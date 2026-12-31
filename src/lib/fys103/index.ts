import type { Course } from "$lib/course/types";
import measuring from "./chapters/measuring";
import arithmetic from "./chapters/arithmetic";
import propagation from "./chapters/propagation";
import statistics from "./chapters/statistics";
import normal from "./chapters/normal";
import combining from "./chapters/combining";
import least_squares from "./chapters/least_squares";
import correlation from "./chapters/correlation";
import counting from "./chapters/counting";
import chi_squared from "./chapters/chi_squared";
import lab from "./chapters/lab";
import midterm from "./chapters/midterm";

export default {
    code: "FYS103",
    name: "Experimental Methods and Error Analysis",
    about: String.raw`The midterm allows **no calculator and no aids**. So every calculation here is made to be solved with pen and paper. Try it that way. Norwegian terms are given in parentheses the first time they appear.

The course page names the book, Taylor: An Introduction to Error Analysis, but not which chapters. This covers the main topics of the whole book.`,
    storage_key: "calcqu-fys103-results",
    course_page: "https://www.nmbu.no/course/fys103",
    chapters: [
        measuring, arithmetic, propagation, statistics, normal, combining,
        least_squares, correlation, counting, chi_squared, lab, midterm
    ]
} satisfies Course;
