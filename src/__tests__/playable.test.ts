import { generateQuestions } from "../data/questions";

test.each(["CACJU", "D7SDN", "343WE"])("playable Turkish tiles for %s", code => {
  const questions = generateQuestions(code);
  expect(questions).toHaveLength(14);
  for (const { answer, letterCount } of questions) {
    expect(answer).toHaveLength(letterCount);
    expect(answer).toMatch(/^[a-zçğıöşüâîûêô]+$/);
  }
});
