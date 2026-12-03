"use client";

import { useContext, useState } from "react";
import { createPortal } from "react-dom";
import BloxxGame from "./BloxxGame";
import { CourseCatalogContext } from "./CourseCatalog";

interface LessonSlide {
  title: string;
  description: string;
  goodCode: string;
  badCode: string;
}

interface CourseCardProps {
  id: string;
  code: string;
  title: string;
  units: number;
  lessons: LessonSlide[];
}

export default function CourseCard({ id, code, title, units, lessons }: CourseCardProps) {
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isLessonOpen, setIsLessonOpen] = useState(false);
  const [isGameOpen, setIsGameOpen] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const catalog = useContext(CourseCatalogContext);

  if (!catalog) {
    throw new Error("CourseCard must be rendered inside CourseCatalog.");
  }

  const { onEnrollmentChange } = catalog;

  function toggleEnrollment() {
    const nextEnrollmentState = !isEnrolled;
    setIsEnrolled(nextEnrollmentState);
    onEnrollmentChange(id, nextEnrollmentState);
  }

  return (
    <article
      className={`course-card${isEnrolled ? " is-enrolled" : ""}`}
      aria-labelledby={`${id}-title`}
    >
      <div className="card-topline">
        <span className="course-code">{code}</span>
        <span className="course-units">{units} {units === 1 ? "unit" : "units"}</span>
      </div>
      <div className="course-card-body">
        <h2 id={`${id}-title`}>{title}</h2>
        {isEnrolled ? (
          <span className="enrolled-badge">Enrolled</span>
        ) : null}
      </div>
      <div className="course-actions">
        <button
          type="button"
          className="lesson-button"
          aria-label={`View ${title} lessons`}
          onClick={() => {
            setSlideIndex(0);
            setIsGameOpen(false);
            setIsLessonOpen(true);
          }}
        >
          View Lessons
        </button>
        <button
          type="button"
          className="lesson-button play-bloxx-button"
          aria-label={`Play Bloxx with ${title} lessons`}
          onClick={() => {
            setSlideIndex(0);
            setIsGameOpen(true);
            setIsLessonOpen(true);
          }}
        >
          Play Bloxx
        </button>
      </div>
      <button
        type="button"
        onClick={toggleEnrollment}
        aria-pressed={isEnrolled}
        className="enrollment-button"
      >
        {isEnrolled ? "Enrolled (Click to Drop)" : "Enroll Now"}
        <span aria-hidden="true">{isEnrolled ? "−" : "+"}</span>
      </button>
      {isLessonOpen
        ? createPortal(
            <div
              className="lesson-backdrop"
              role="presentation"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setIsLessonOpen(false);
              }}
            >
          <section
            className={`lesson-modal${isGameOpen ? " with-game" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-lesson-title`}
          >
            <header className="lesson-header">
              <div>
                <p>{code} · Short lesson</p>
                <h2 id={`${id}-lesson-title`}>{title}</h2>
              </div>
              <div className="lesson-header-actions">
                <button
                  type="button"
                  className="game-toggle"
                  aria-expanded={isGameOpen}
                  onClick={() => setIsGameOpen((open) => !open)}
                >
                  {isGameOpen ? "Hide Bloxx" : "Play Bloxx"}
                </button>
                <button type="button" onClick={() => setIsLessonOpen(false)} aria-label="Close lessons">×</button>
              </div>
            </header>
            <div className="lesson-layout">
              <div className="lesson-content">
                <div className="lesson-slide">
                  <span>Lesson {slideIndex + 1} of 5</span>
                  <h3>{lessons[slideIndex].title}</h3>
                  <p className="lesson-description">{lessons[slideIndex].description}</p>
                  <div className="lesson-examples">
                    <section className="lesson-example good-example">
                      <h4><span aria-hidden="true">✓</span> Do this</h4>
                      <pre><code>{lessons[slideIndex].goodCode}</code></pre>
                    </section>
                    <section className="lesson-example bad-example">
                      <h4><span aria-hidden="true">×</span> Avoid this</h4>
                      <pre><code>{lessons[slideIndex].badCode}</code></pre>
                    </section>
                  </div>
                </div>
                <div className="lesson-progress" aria-label={`Slide ${slideIndex + 1} of 5`}>
                  {lessons.map((_, index) => (
                    <span key={index} className={index === slideIndex ? "active" : ""} />
                  ))}
                </div>
                <footer className="lesson-footer">
                  <button
                    type="button"
                    onClick={() => setSlideIndex((current) => Math.max(0, current - 1))}
                    disabled={slideIndex === 0}
                  >
                    Previous
                  </button>
                  {slideIndex < lessons.length - 1 ? (
                    <button type="button" className="lesson-next" onClick={() => setSlideIndex((current) => current + 1)}>
                      Next
                    </button>
                  ) : (
                    <button type="button" className="lesson-next" onClick={() => setIsLessonOpen(false)}>
                      Finish
                    </button>
                  )}
                </footer>
              </div>
              {isGameOpen ? <BloxxGame /> : null}
            </div>
          </section>
            </div>,
            document.body,
          )
        : null}
    </article>
  );
}
