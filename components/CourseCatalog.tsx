"use client";

import { createContext, useState, type ReactNode } from "react";
import CourseToolbar from "./CourseToolbar";

interface Course {
  id: string;
  code: string;
  title: string;
  units: number;
}

interface CourseCatalogProps {
  courses: Course[];
  children: ReactNode;
}

interface CourseCatalogState {
  query: string;
  onEnrollmentChange: (courseId: string, isEnrolled: boolean) => void;
}

export const CourseCatalogContext = createContext<CourseCatalogState | null>(null);

export default function CourseCatalog({ courses, children }: CourseCatalogProps) {
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(() => new Set());
  const enrolledUnits = courses.reduce(
    (total, course) => total + (enrolledIds.has(course.id) ? course.units : 0),
    0,
  );

  function updateEnrollment(courseId: string, isEnrolled: boolean) {
    setEnrolledIds((currentIds) => {
      const nextIds = new Set(currentIds);
      if (isEnrolled) {
        nextIds.add(courseId);
      } else {
        nextIds.delete(courseId);
      }
      return nextIds;
    });
  }

  return (
    <CourseCatalogContext.Provider
      value={{ query: "", onEnrollmentChange: updateEnrollment }}
    >
      <CourseToolbar
        enrolledUnits={enrolledUnits}
        enrolledCount={enrolledIds.size}
        totalUnits={courses.reduce((total, course) => total + course.units, 0)}
      />
      {children}
    </CourseCatalogContext.Provider>
  );
}
