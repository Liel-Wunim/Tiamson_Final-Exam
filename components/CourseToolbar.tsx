"use client";

interface CourseToolbarProps {
  enrolledUnits: number;
  enrolledCount: number;
  totalUnits: number;
}

export default function CourseToolbar({
  enrolledUnits,
  enrolledCount,
  totalUnits,
}: CourseToolbarProps) {
  const segments = [3, 3, 2, 1, 1, 1, 1];
  const maxUnits = totalUnits;
  const loadText =
    enrolledUnits === 0
      ? "Balanced load. Comfortable for most weeks."
      : enrolledUnits <= 6
        ? "Light load. A comfortable start."
        : enrolledUnits <= maxUnits - 2
          ? "Balanced load. Comfortable for most weeks."
          : "Heavy load. Prepare for a busy semester.";

  return (
    <section className="load-card" aria-live="polite" aria-atomic="true">
      <p className="load-label">Your load</p>
      <p className="load-value">
        <strong>{enrolledUnits}</strong>
        <span>of {totalUnits} units</span>
      </p>
      <div className="load-track" aria-label={`${enrolledUnits} of ${totalUnits} units`}>
        {segments.map((_, index) => (
          <span
            key={index}
            className={
              (index + 1) / segments.length <= enrolledUnits / totalUnits
                ? "load-segment filled"
                : "load-segment"
            }
          />
        ))}
      </div>
      <div className="load-summary">
        <span>{loadText}</span>
        <b>{enrolledCount} {enrolledCount === 1 ? "course" : "courses"} enrolled</b>
      </div>
    </section>
  );
}
