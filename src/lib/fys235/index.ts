import type { Course } from "$lib/course/types";
import units from "./chapters/units";
import dc from "./chapters/dc";
import analysis from "./chapters/analysis";
import transients from "./chapters/transients";
import ac from "./chapters/ac";
import semiconductors from "./chapters/semiconductors";
import diodes from "./chapters/diodes";
import bjt from "./chapters/bjt";
import fet from "./chapters/fet";
import opamps from "./chapters/opamps";
import applications from "./chapters/applications";
import lab from "./chapters/lab";
import exam from "./chapters/exam";

export default {
    code: "FYS235",
    name: "Electronics",
    storage_key: "calcqu-fys235-results",
    course_page: "https://www.nmbu.no/course/fys235",
    chapters: [
        units, dc, analysis, transients, ac, semiconductors, diodes, bjt, fet, opamps, applications, lab, exam
    ]
} satisfies Course;
