import { notFound } from "next/navigation";
import { QUIZZES } from "../../lib/quizzes";
import QuizRunner from "../../components/QuizRunner";

export default async function QuizPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const quiz = QUIZZES[id];
  if (!quiz) notFound();

  return <QuizRunner quiz={quiz} />;
}
