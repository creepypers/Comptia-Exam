import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('CompTIA Security+ Simulator UI', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders launcher with Exam A, B, and C cards', () => {
    render(<App />);
    expect(
      screen.getByText(/CompTIA Security\+ \(SY0-701\) Practice Exam Simulator/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Practice Exam A')).toBeInTheDocument();
    expect(screen.getByText('Practice Exam B')).toBeInTheDocument();
    expect(screen.getByText('Practice Exam C')).toBeInTheDocument();
  });

  it('launches Exam A in Exam Mode through NDA Agreement into PBQ A1, saves Comment, and navigates via Item Review', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Start Exam A \(Timed\)/i }));
    expect(screen.getByText(/Exam Mode Briefing — Practice Exam A/i)).toBeInTheDocument();

    const beginBtn = screen.getByRole('button', { name: /Begin Exam/i });
    expect(beginBtn).toBeDisabled();
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: /Yes, I accept the terms of the CompTIA Candidate Agreement/i,
      })
    );
    expect(beginBtn).toBeEnabled();
    fireEvent.click(beginBtn);

    expect(screen.getByText('Question 1 of 90')).toBeInTheDocument();
    expect(screen.getByText(/Match the description with the most accurate attack type/i)).toBeInTheDocument();

    // Flag Q1 and save a comment
    fireEvent.click(screen.getByRole('button', { name: /Flag for Review/i }));
    expect(screen.getByRole('button', { name: /Flagged$/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Comment/i }));
    fireEvent.change(screen.getByPlaceholderText(/Enter your comment on this question/i), {
      target: { value: 'Check vishing vs phishing' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Comment/i }));
    expect(screen.getByLabelText('Comment saved')).toBeInTheDocument();

    // Open Navigator / Item Review
    fireEvent.click(screen.getByRole('button', { name: /Navigator/i }));
    expect(screen.getByText(/Flagged: 1/i)).toBeInTheDocument();

    // Jump to Q6 (first MCQ) and toggle Highlight mode
    fireEvent.click(screen.getByRole('button', { name: /Question 6 \(A6\)/i }));
    expect(screen.getByText('Question 6 of 90')).toBeInTheDocument();
    expect(screen.getByText(/Passive reconnaissance/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Highlight$/i }));
    expect(screen.getByText(/Highlight Mode ON/i)).toBeInTheDocument();
  });

  it('supports Practice Mode instant Check Answer with Professor Messer explanation', () => {
    render(<App />);
    const practiceButtons = screen.getAllByRole('button', { name: /Practice Mode/i });
    fireEvent.click(practiceButtons[0]);
    fireEvent.click(screen.getByRole('button', { name: /Start Exam A \(Practice\)/i }));

    expect(screen.getByText('Question 1 of 90')).toBeInTheDocument();
    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    }
    expect(screen.getByText('Question 6 of 90')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: /B\. Passive reconnaissance/i }));
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));

    expect(screen.getByText(/Correct — Answer: B/i)).toBeInTheDocument();
    expect(screen.getByText(/SY0-701, Objective 5\.5 - Penetration Tests/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Professor Messer Video/i })).toHaveAttribute(
      'href',
      'https://professormesser.link/701050502'
    );
  });

  it('generates and launches a randomized mixed exam across A, B, and C', () => {
    render(<App />);
    expect(
      screen.getByText(/Create Randomized Mixed Exam \(Unlimited New Exams\)/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /45 Qs \(45m\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /Generate & Start/i }));

    expect(screen.getByText(/Exam Mode Briefing — Mixed Exam \(A\+B\+C\)/i)).toBeInTheDocument();
    expect(screen.getByText(/45 \(3 PBQs \+ 42 MCQs\)/i)).toBeInTheDocument();
    expect(screen.getByText(/45:00 Minutes/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('checkbox', {
        name: /Yes, I accept the terms of the CompTIA Candidate Agreement/i,
      })
    );
    fireEvent.click(screen.getByRole('button', { name: /Begin Exam/i }));
    expect(screen.getByText('Question 1 of 45')).toBeInTheDocument();
    expect(screen.getByText(/CompTIA Security\+ \(SY0-701\) — Mixed Exam \(A\+B\+C\)/i)).toBeInTheDocument();
  });
});
