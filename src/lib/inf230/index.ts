import quizzes from './questions.json';
import type { Category } from '$lib/mcq';

/** INF230 theory quizzes: Turtle, SPARQL, SQL, relational algebra and relational calculus */
export const categories = quizzes.categories as Category[];
