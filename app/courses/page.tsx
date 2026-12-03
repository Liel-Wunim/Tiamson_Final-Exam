import CourseCatalog from "../../components/CourseCatalog";
import CourseCard from "../../components/CourseCard";
import SitePreferences from "../../components/SitePreferences";

interface LessonSlide {
  title: string;
  description: string;
  goodCode: string;
  badCode: string;
}

interface Course {
  id: string;
  code: string;
  title: string;
  units: number;
  lessons: LessonSlide[];
}

const courses: Course[] = [
  {
    id: "cpepe-361",
    code: "CPEPE361",
    title: "Software Development 1",
    units: 3,
    lessons: [
      {
        title: "Split the web into layers",
        description: "HTML gives content structure, CSS controls its appearance, and JavaScript adds behavior.",
        goodCode: `<h1>Course planner</h1>
<button id="enroll">Enroll</button>`,
        badCode: `<h1 style="color: red"
  onclick="alert('hi')">
  Course planner
</h1>`,
      },
      {
        title: "Wait for the page before using it",
        description: "Defer lets the browser build the document before your script runs.",
        goodCode: `<script src="app.js" defer></script>`,
        badCode: `<head>
  <script src="app.js"></script>
</head>`,
      },
      {
        title: "Use clear, safe variables",
        description: "Prefer const for values that do not get reassigned, and let when a value changes.",
        goodCode: `const courseCode = "CPEPE361";
let enrolled = false;
enrolled = true;`,
        badCode: `var x = "CPEPE361";
x = true; // unclear type and purpose`,
      },
      {
        title: "Convert form values before math",
        description: "HTML input values are strings, even when the input type is number.",
        goodCode: `const units = Number(input.value);
const total = units + 3;`,
        badCode: `const total = input.value + 3;
// "4" + 3 becomes "43"`,
      },
      {
        title: "Render data with React",
        description: "Use state for interactive values and a stable ID for each item rendered with map.",
        goodCode: `const [active, setActive] = useState(false);
courses.map((course) => (
  <CourseCard key={course.id} {...course} />
))`,
        badCode: `let active = false;
courses.map((course, index) => (
  <CourseCard key={index} />
))`,
      },
    ],
  },
  {
    id: "cpe-363",
    code: "CPE363",
    title: "Software Design",
    units: 3,
    lessons: [
      {
        title: "Give each component one job",
        description: "Small focused components are easier to understand, test, and reuse.",
        goodCode: `function CourseTitle({ title }) {
  return <h2>{title}</h2>;
}`,
        badCode: `function CourseTitle({ title }) {
  // fetches data, enrolls, filters,
  // formats, and renders everything
}`,
      },
      {
        title: "Describe props with a type",
        description: "A TypeScript interface documents the data a component needs.",
        goodCode: `interface CourseProps {
  title: string;
  units: number;
}`,
        badCode: `function CourseCard(props: any) {
  return <h2>{props.titel}</h2>;
}`,
      },
      {
        title: "Keep display and data separate",
        description: "Store course details as objects, then render the list from that data.",
        goodCode: `const courses = [
  { id: "c1", title: "Software Design" },
];
courses.map((course) => (
  <CourseCard key={course.id} {...course} />
));`,
        badCode: `<CourseCard title="Software Design" />
<CourseCard title="Computer Architecture" />
{/* repeated markup is hard to maintain */}`,
      },
      {
        title: "Keep state with the interaction",
        description: "Use a state setter so React knows when the UI should update.",
        goodCode: `const [open, setOpen] = useState(false);
<button onClick={() => setOpen(!open)}>
  Toggle
</button>`,
        badCode: `let open = false;
<button onClick={() => { open = !open; }}>
  Toggle
</button>`,
      },
      {
        title: "Make actions accessible",
        description: "Use real buttons and expose toggle state to assistive technology.",
        goodCode: `<button
  aria-pressed={isEnrolled}
  onClick={toggleEnrollment}
>
  Enroll
</button>`,
        badCode: `<div onClick={toggleEnrollment}>
  Enroll
</div>`,
      },
    ],
  },
  {
    id: "es-085",
    code: "ES085",
    title: "Computer Programming 2",
    units: 2,
    lessons: [
      {
        title: "Choose const or let",
        description: "Use const by default; use let only when you need to reassign the variable.",
        goodCode: `const course = "CPE 363";
let score = 0;
score = score + 5;`,
        badCode: `var course = "CPE 363";
var score = 0; // avoid var`,
      },
      {
        title: "Check types and compare strictly",
        description: "Strict equality checks both value and type, preventing surprising coercion.",
        goodCode: `const passed = score === 80;
console.log("Passed:", passed);`,
        badCode: `const passed = score == "80";
// true after implicit conversion`,
      },
      {
        title: "Return values from functions",
        description: "An explicit return sends the result back to the caller.",
        goodCode: `const double = (value) => {
  return value * 2;
};`,
        badCode: `const double = (value) => {
  value * 2; // returns undefined
};`,
      },
      {
        title: "Use arrays and objects",
        description: "Arrays hold ordered records; objects give each value a readable property name.",
        goodCode: `const course = {
  code: "ES085",
  units: 2,
};
const courses = [course];`,
        badCode: `const course = ["ES085", 2];
// unclear positions and meaning`,
      },
      {
        title: "Transform lists without manual loops",
        description: "map creates a new list of transformed values; filter keeps matching items.",
        goodCode: `const titles = courses.map((c) => c.title);
const labs = courses.filter((c) => c.units > 2);`,
        badCode: `for (let i = 0; i < courses.length; i++) {
  courses[i].title = courses[i].title.toUpperCase();
}`,
      },
    ],
  },
  {
    id: "cpe-463",
    code: "CPE463",
    title: "Computer Architecture",
    units: 4,
    lessons: [
      {
        title: "Follow the instruction cycle",
        description: "A processor fetches an instruction, decodes it, then executes its operation.",
        goodCode: `while (running) {
  instruction = fetch(pc);
  operation = decode(instruction);
  execute(operation);
  pc++;
}`,
        badCode: `execute(nextInstruction);
// no fetch, decode, or
// program-counter update`,
      },
      {
        title: "Understand binary place values",
        description: "Each binary digit represents a power of two, starting at 2⁰ on the right.",
        goodCode: `// 1011₂ = 8 + 0 + 2 + 1
const decimal = 11;`,
        badCode: `const decimal = 1011;
// reading the bit pattern
// as a base-10 number`,
      },
      {
        title: "Use registers for immediate work",
        description: "Registers are tiny, very fast CPU storage used while instructions execute.",
        goodCode: `R1 = 7;
R2 = 5;
R3 = R1 + R2;`,
        badCode: `read disk -> add values -> write disk
// storage devices are not CPU registers`,
      },
      {
        title: "Know the memory hierarchy",
        description: "Small, fast storage is close to the CPU; larger storage is typically slower.",
        goodCode: `registers -> cache -> RAM -> SSD
fast/small       slower/larger`,
        badCode: `SSD -> cache -> registers -> RAM
// ignores the usual hierarchy`,
      },
      {
        title: "Cache nearby data for speed",
        description: "Locality means recently or nearby used data is likely to be requested again.",
        goodCode: `for (let i = 0; i < values.length; i++) {
  total += values[i];
}`,
        badCode: `for (const index of randomIndexes) {
  total += values[index];
}`,
      },
    ],
  },
];

export default function CoursesPage() {
  return (
    <main className="portal-shell">
      <div className="planner">
        <header className="planner-heading">
          <h1>Course load planner</h1>
          <p>Pick your CPE subjects for the semester and watch your units add up.</p>
          <SitePreferences />
        </header>
        <CourseCatalog courses={courses}>
          <section className="course-grid" aria-label="Computer Engineering courses">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                id={course.id}
                code={course.code}
                title={course.title}
                units={course.units}
                lessons={course.lessons}
              />
            ))}
          </section>
        </CourseCatalog>
      </div>
    </main>
  );
}
