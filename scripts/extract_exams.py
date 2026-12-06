#!/usr/bin/env python3
"""Extract and cross-validate all 270 questions (Exam A, B, C) from Professor Messer's
CompTIA SY0-701 Security+ Practice Exams v18 PDF into src/data/exam-{a,b,c}.json.
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = ROOT / "professor-messer-sy0-701-comptia-security-plus-practice-exams-v18.pdf"
OUT_DIR = ROOT / "src" / "data"

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pbq_data import PBQ_DATA  # noqa: E402

EXAM_CONFIG = {
    "A": {"quick_page": 42, "detail_start": 52, "detail_end": 139},
    "B": {"quick_page": 170, "detail_start": 177, "detail_end": 265},
    "C": {"quick_page": 298, "detail_start": 306, "detail_end": 393},
}


def load_pdf_pages() -> list[str]:
    if not PDF_PATH.exists():
        raise FileNotFoundError(f"PDF not found at {PDF_PATH}")
    res = subprocess.run(
        ["pdftotext", "-layout", str(PDF_PATH), "-"],
        capture_output=True,
        text=True,
        check=True,
    )
    return res.stdout.split("\x0c")


def parse_quick_answers(page_text: str, exam_id: str) -> dict[str, list[str]]:
    pattern = re.compile(
        rf"({exam_id}\d+)\.\s+([A-G](?:(?:,\s*[A-G])*(?:,?\s+and\s+[A-G]))?)"
    )
    answers: dict[str, list[str]] = {}
    for qid, ans_str in pattern.findall(page_text):
        letters = re.findall(r"[A-G]", ans_str)
        answers[qid] = letters

    expected_ids = {f"{exam_id}{n}" for n in range(6, 91)}
    missing = expected_ids - set(answers.keys())
    extra = set(answers.keys()) - expected_ids
    if missing or extra or len(answers) != 85:
        raise ValueError(
            f"Quick answers mismatch for Exam {exam_id}: count={len(answers)}, missing={sorted(missing)}, extra={sorted(extra)}"
        )
    return answers


def clean_page_lines(page_text: str, exam_id: str) -> list[str]:
    cleaned: list[str] = []
    footer_re = re.compile(rf"^\s*(?:\d+\s+)?Practice Exam {exam_id} - Answers(?:\s+\d+)?\s*$")
    page_num_re = re.compile(r"^\s*\d{1,3}\s*$")
    for line in page_text.splitlines():
        if footer_re.match(line):
            continue
        if page_num_re.match(line):
            continue
        cleaned.append(line.rstrip())
    return cleaned


def split_sequential_questions(lines: list[str], exam_id: str) -> dict[str, list[str]]:
    blocks: dict[str, list[str]] = {}
    current_num: int | None = None
    expected_next = 6

    for line in lines:
        if expected_next <= 90:
            m = re.match(rf"^\s*{exam_id}{expected_next}\.\s*(.*)$", line)
            if m:
                qid = f"{exam_id}{expected_next}"
                blocks[qid] = [line]
                current_num = expected_next
                expected_next += 1
                continue
        if current_num is not None:
            blocks[f"{exam_id}{current_num}"].append(line)

    if len(blocks) != 85:
        missing = [f"{exam_id}{n}" for n in range(6, 91) if f"{exam_id}{n}" not in blocks]
        raise ValueError(
            f"Detailed answers split failed for Exam {exam_id}: got {len(blocks)}, missing={missing[:10]}"
        )
    return blocks


def normalize_prose(lines: list[str]) -> str:
    """Join wrapped PDF lines into clean paragraphs while preserving intentional paragraph breaks."""
    paragraphs: list[str] = []
    current: list[str] = []
    for raw in lines:
        stripped = raw.strip()
        if not stripped:
            if current:
                paragraphs.append(" ".join(current))
                current = []
        else:
            current.append(stripped)
    if current:
        paragraphs.append(" ".join(current))
    return "\n\n".join(paragraphs)


def extract_prompt_and_exhibit(stem_lines: list[str], qid: str) -> tuple[str, str | None]:
    """Separate normal wrapped question prose from unindented log/code exhibit blocks."""
    # Remove the leading "A6. " prefix from first line
    first = re.sub(rf"^\s*{qid}\.\s*", "", stem_lines[0]).rstrip()
    rest = stem_lines[1:]

    # In pdftotext -layout, question stem lines are indented ~5-6 spaces to align after "A6. ",
    # whereas embedded log/config exhibits (like C25, C54) start at column 0 (indent <= 1).
    has_unindented_exhibit = any(
        line.strip() and (len(line) - len(line.lstrip(" "))) <= 1 for line in rest
    )
    if not has_unindented_exhibit:
        all_lines = [first] + [l.strip() for l in rest]
        return normalize_prose(all_lines), None

    # Split into prose before exhibit, exhibit lines, and prose after exhibit.
    # Stay in exhibit until a blank line followed by normal prose (indent >= 3).
    pre_prose: list[str] = [first]
    exhibit_lines: list[str] = []
    post_prose: list[str] = []
    state = "pre"
    saw_blank_in_exhibit = False

    for line in rest:
        stripped = line.strip()
        indent = len(line) - len(line.lstrip(" "))
        if state == "pre":
            if stripped and indent <= 1:
                state = "exhibit"
                exhibit_lines.append(line.rstrip())
            else:
                pre_prose.append(stripped)
        elif state == "exhibit":
            if not stripped:
                saw_blank_in_exhibit = True
                exhibit_lines.append("")
            elif saw_blank_in_exhibit and indent >= 3:
                state = "post"
                post_prose.append(stripped)
            else:
                saw_blank_in_exhibit = False
                exhibit_lines.append(line.rstrip())
        else:
            post_prose.append(stripped)

    while exhibit_lines and not exhibit_lines[-1].strip():
        exhibit_lines.pop()

    prompt_parts = []
    pre_text = normalize_prose(pre_prose)
    if pre_text:
        prompt_parts.append(pre_text)
    post_text = normalize_prose(post_prose)
    if post_text:
        prompt_parts.append(post_text)

    return "\n\n".join(prompt_parts), "\n".join(exhibit_lines) if exhibit_lines else None


def parse_mcq_block(qid: str, exam_id: str, number: int, lines: list[str], quick_ans: list[str]) -> dict:
    # Find markers inside the block
    opt_start_idx = None
    ans_idx = None
    incorrect_idx = None
    more_info_idx = None

    for idx, line in enumerate(lines):
        if opt_start_idx is None and re.search(r"❍\s+[A-G]\.", line):
            opt_start_idx = idx
        if ans_idx is None and re.match(r"^\s*The Answers?:", line):
            ans_idx = idx
        if incorrect_idx is None and re.match(r"^\s*The incorrect answers?:", line):
            incorrect_idx = idx
        if more_info_idx is None and re.match(r"^\s*More information:", line):
            more_info_idx = idx

    if opt_start_idx is None or ans_idx is None or more_info_idx is None:
        raise ValueError(
            f"Missing section markers in {qid}: opt={opt_start_idx}, ans={ans_idx}, more={more_info_idx}"
        )

    # 1. Stem / Prompt + optional Exhibit
    stem_lines = lines[:opt_start_idx]
    prompt, exhibit = extract_prompt_and_exhibit(stem_lines, qid)

    # 2. Options (from opt_start_idx to ans_idx)
    options: list[dict[str, str]] = []
    cur_letter: str | None = None
    cur_opt_lines: list[str] = []
    for line in lines[opt_start_idx:ans_idx]:
        m = re.match(r"^\s*❍\s+([A-G])\.\s*(.+)$", line)
        if m:
            if cur_letter is not None:
                options.append({"letter": cur_letter, "text": " ".join(cur_opt_lines).strip()})
            cur_letter = m.group(1)
            cur_opt_lines = [m.group(2).strip()]
        else:
            stripped = line.strip()
            if stripped and cur_letter is not None:
                cur_opt_lines.append(stripped)
    if cur_letter is not None:
        options.append({"letter": cur_letter, "text": " ".join(cur_opt_lines).strip()})

    if len(options) < 4:
        raise ValueError(f"{qid}: expected >=4 options, got {len(options)}")

    # 3. Correct Answer(s) + Correct Explanation
    ans_end = incorrect_idx if incorrect_idx is not None else more_info_idx
    ans_block = lines[ans_idx:ans_end]

    # Collect header lines of "The Answer(s): ..." up until prose starts
    # Prose usually does NOT start with "A. " or continuation of "and B. ..."
    header_lines = [re.sub(r"^\s*The Answers?:\s*", "", ans_block[0]).strip()]
    prose_start = 1
    while prose_start < len(ans_block):
        nxt = ans_block[prose_start].strip()
        if not nxt:
            prose_start += 1
            break
        # Continuation of multi-line answer header (e.g. C54: "E. The attacker ...")
        # or short wrapped answer title when header line ended with "and" or ","
        prev = header_lines[-1]
        if (
            prev.endswith("and")
            or prev.endswith(",")
            or re.match(r"^[A-G]\.\s+", nxt)
            or re.match(r"^and\s+[A-G]\.\s+", nxt)
        ):
            header_lines.append(nxt)
            prose_start += 1
        else:
            # Check if this line is a continuation of the option text in header
            # Heuristic: in PDF, The Answer header is indented ~4-7 spaces and prose starts at same indent,
            # whereas continuation of option text in "The Answer:" is often indented deeper (e.g. >= 10 spaces).
            raw_line = ans_block[prose_start]
            indent = len(raw_line) - len(raw_line.lstrip(" "))
            if indent >= 12 and len(header_lines) <= 2:
                header_lines.append(nxt)
                prose_start += 1
            else:
                break

    header_str = " ".join(h for h in header_lines if h).strip()
    # Extract letters preceding ". " in header_str
    parsed_letters = re.findall(r"(?:^|\band\s+|,\s*)([A-G])\.", header_str)
    if not parsed_letters:
        raise ValueError(f"{qid}: could not parse answer letters from header: {header_str!r}")

    if sorted(parsed_letters) != sorted(quick_ans):
        raise ValueError(
            f"{qid}: answer mismatch! detailed={parsed_letters} vs quick={quick_ans} (header={header_str!r})"
        )

    correct_explanation = normalize_prose(ans_block[prose_start:])
    if not correct_explanation:
        raise ValueError(f"{qid}: empty correctExplanation")

    # 4. Incorrect Explanations (from incorrect_idx to more_info_idx)
    incorrect_explanations: dict[str, str] = {}
    if incorrect_idx is not None:
        inc_lines = lines[incorrect_idx + 1 : more_info_idx]
        cur_inc_letter: str | None = None
        cur_inc_text: list[str] = []
        valid_letters = {o["letter"] for o in options} - set(quick_ans)
        option_text_to_letter = {
            o["text"].lower(): o["letter"] for o in options if o["letter"] in valid_letters
        }

        for line in inc_lines:
            m = re.match(r"^\s*([A-G])\.\s+(.+)$", line)
            matched_letter: str | None = None
            if m:
                cand_letter = m.group(1)
                if cand_letter in valid_letters:
                    matched_letter = cand_letter
                else:
                    # Handle rare PDF label typo (e.g. C16 labels option C's explanation as "E.")
                    cand_prefix = m.group(2).strip().lower()
                    unexplained = {
                        opt_txt: true_letter
                        for opt_txt, true_letter in option_text_to_letter.items()
                        if true_letter not in incorrect_explanations and true_letter != cur_inc_letter
                    }
                    for opt_txt, true_letter in unexplained.items():
                        if opt_txt == cand_prefix or opt_txt.startswith(cand_prefix):
                            matched_letter = true_letter
                            break
                    if matched_letter is None:
                        for opt_txt, true_letter in unexplained.items():
                            if cand_prefix.startswith(opt_txt):
                                matched_letter = true_letter
                                break

            if matched_letter is not None:
                if cur_inc_letter is not None:
                    body = normalize_prose(cur_inc_text[1:]) if len(cur_inc_text) > 1 else normalize_prose(cur_inc_text)
                    incorrect_explanations[cur_inc_letter] = body
                cur_inc_letter = matched_letter
                cur_inc_text = [m.group(2).strip()]
            elif cur_inc_letter is not None:
                cur_inc_text.append(line)
        if cur_inc_letter is not None:
            body = normalize_prose(cur_inc_text[1:]) if len(cur_inc_text) > 1 else normalize_prose(cur_inc_text)
            incorrect_explanations[cur_inc_letter] = body

    # Ensure every incorrect option has an explanation
    expected_incorrect = {o["letter"] for o in options} - set(quick_ans)
    missing_inc = expected_incorrect - set(incorrect_explanations.keys())
    if missing_inc:
        # Some multi-line option titles wrap in "The incorrect answers:" - still letter starts on first line,
        # so missing_inc should normally be empty. Check if any happened!
        raise ValueError(
            f"{qid}: missing incorrect explanations for {sorted(missing_inc)} (got {sorted(incorrect_explanations.keys())})"
        )

    # 5. More information (Objective + Video URL)
    more_lines = [l.strip() for l in lines[more_info_idx + 1 :] if l.strip()]
    objective = ""
    video_url = ""
    for l in more_lines:
        if l.startswith("SY0-701") or l.startswith("SY0-601"):
            objective = l.replace("SY0-601", "SY0-701", 1)
        elif l.startswith("https://professormesser.link/") or l.startswith("http://professormesser.link/"):
            video_url = l.replace("http://", "https://", 1)

    if not objective or not video_url:
        raise ValueError(f"{qid}: missing objective ({objective!r}) or videoUrl ({video_url!r})")

    domain_match = re.search(r"(?:Objective|Section)\s+(\d+)\.\d+", objective)
    if not domain_match:
        raise ValueError(f"{qid}: could not extract domain number from {objective!r}")
    domain = int(domain_match.group(1))
    if domain not in (1, 2, 3, 4, 5):
        raise ValueError(f"{qid}: invalid domain {domain}")

    obj = {
        "id": qid,
        "examId": exam_id,
        "number": number,
        "kind": "mcq",
        "domain": domain,
        "objective": objective,
        "videoUrl": video_url,
        "prompt": prompt,
        "options": options,
        "selectCount": len(quick_ans),
        "correctAnswers": quick_ans,
        "correctExplanation": correct_explanation,
        "incorrectExplanations": incorrect_explanations,
    }
    if exhibit:
        obj["exhibit"] = exhibit
    return obj


def main() -> None:
    pages = load_pdf_pages()
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    summary = []
    for exam_id, cfg in EXAM_CONFIG.items():
        quick = parse_quick_answers(pages[cfg["quick_page"] - 1], exam_id)

        all_lines: list[str] = []
        for pnum in range(cfg["detail_start"], cfg["detail_end"] + 1):
            all_lines.extend(clean_page_lines(pages[pnum - 1], exam_id))

        blocks = split_sequential_questions(all_lines, exam_id)
        mcqs = []
        for num in range(6, 91):
            qid = f"{exam_id}{num}"
            mcqs.append(parse_mcq_block(qid, exam_id, num, blocks[qid], quick[qid]))

        pbqs = PBQ_DATA[exam_id]
        questions = pbqs + mcqs
        assert len(questions) == 90, f"Exam {exam_id} count != 90"

        out_file = OUT_DIR / f"exam-{exam_id.lower()}.json"
        out_payload = {
            "examId": exam_id,
            "title": f"Practice Exam {exam_id}",
            "durationMinutes": 90,
            "totalQuestions": len(questions),
            "questions": questions,
        }
        out_file.write_text(json.dumps(out_payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

        multi_count = sum(1 for q in mcqs if q["selectCount"] > 1)
        exhibit_count = sum(1 for q in mcqs if "exhibit" in q)
        summary.append(
            f"Exam {exam_id}: {len(questions)} questions ({len(pbqs)} PBQs, {len(mcqs)} MCQs, {multi_count} multi-select, {exhibit_count} exhibits) -> {out_file.name}"
        )

    print("Extraction & 100% Quick-Answer validation succeeded:")
    for line in summary:
        print("  -", line)


if __name__ == "__main__":
    main()
