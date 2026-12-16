import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { GraduationCap, Plus, Search } from "lucide-react";
import { useWorkspaceStore } from "../../stores/workspace";
import { apiErrorMessage, apiRequest } from "../../lib/api";
import { useMyRoles } from "../../lib/useRoles";
import { Badge, Button, Card, EmptyState, Input } from "@worksphere/ui";

interface Course { id: string; title: string; description: string | null; category: string | null; status: string }
interface Employee { id: string; name: string; email: string | null }

export default function CoursesPage() {
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const lms = useWorkspaceStore((state) => state.settings.lms);
  const { email: myEmail, isPrivileged } = useMyRoles();
  const [courses, setCourses] = useState<Course[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<"draft" | "published" | "archived">("published");
  const [enrollSelections, setEnrollSelections] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!organizationId) { setLoading(false); return; }
    setLoading(true);
    const [coursesRes, employeesRes] = await Promise.all([
      apiRequest<Course[]>("/courses", { organizationId }),
      apiRequest<Employee[]>("/employees?pageSize=100", { organizationId }),
    ]);
    setLoading(false);
    if (coursesRes.status !== 200) {
      setError(apiErrorMessage(coursesRes, "Could not load courses"));
      return;
    }
    setCourses(coursesRes.json?.data ?? []);
    setEmployees(employeesRes.json?.data ?? []);
    setError("");
  }, [organizationId]);

  useEffect(() => { void load(); }, [load]);

  const myEmployee = useMemo(
    () => employees.find((e) => e.email && myEmail && e.email.toLowerCase() === myEmail.toLowerCase()) ?? null,
    [employees, myEmail]
  );
  const visible = courses.filter((c) => !query.trim() || c.title.toLowerCase().includes(query.trim().toLowerCase()));

  async function createCourse(event: FormEvent) {
    event.preventDefault();
    if (!organizationId) return;
    setError(""); setNotice("");
    const result = await apiRequest("/courses", {
      method: "POST", organizationId,
      body: { title, description: description || undefined, category: category || undefined, status },
    });
    if (result.status !== 201) { setError(apiErrorMessage(result, "Could not create course")); return; }
    setTitle(""); setDescription(""); setCategory("");
    setNotice("Course created.");
    await load();
  }

  async function enroll(courseId: string, employeeId: string) {
    if (!organizationId || !employeeId) return;
    setError(""); setNotice("");
    const result = await apiRequest("/courses/enrollments", { method: "POST", organizationId, body: { courseId, employeeId } });
    if (result.status !== 201) { setError(apiErrorMessage(result, "Could not enroll")); return; }
    setNotice("Enrollment saved.");
  }

  return (
    <div className="space-y-6">
      <div className="min-w-0">
        <p className="text-sm font-medium text-faint">Learning / Courses</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">Courses</h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-sub">
          {lms.welcomeMessage} Passing score: <strong className="font-semibold text-ink">{lms.passingScorePercent}%</strong>.
          {!lms.selfEnrollment && !isPrivileged && " Self-enrollment is off — an admin or manager enrolls learners."}
        </p>
      </div>

      {error && <Card padding="p-4" className="border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10"><p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p></Card>}
      {notice && <Card padding="p-4" className="border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10"><p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">{notice}</p></Card>}

      {isPrivileged && (
        <Card>
          <h2 className="mb-4 text-base font-bold tracking-tight text-ink">Create a course</h2>
          <form onSubmit={createCourse} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="course-title" className="text-sm font-medium text-ink">Title</label>
              <Input id="course-title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Onboarding essentials" />
            </div>
            <div className="space-y-2">
              <label htmlFor="course-category" className="text-sm font-medium text-ink">Category</label>
              <Input id="course-category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Compliance" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="course-description" className="text-sm font-medium text-ink">Description</label>
              <Input id="course-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What learners will get from this course" />
            </div>
            <div className="space-y-2">
              <label htmlFor="course-status" className="text-sm font-medium text-ink">Status</label>
              <select id="course-status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="flex h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button type="submit"><Plus size={16} /> Create course</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="relative w-full max-w-xs">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search courses" aria-label="Search courses"
          className="h-10 w-full rounded-xl border border-line bg-surface py-2 pl-9 pr-3 text-sm text-ink shadow-sm placeholder:text-faint focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center text-sm text-sub">Loading courses…</div>
      ) : visible.length === 0 ? (
        <Card padding="p-0"><EmptyState title="No courses yet" description={query ? `Nothing matches “${query.trim()}”.` : "Create the first course or enable the Learning product in settings."} icon={GraduationCap} /></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((course) => (
            <Card key={course.id} hover className="flex flex-col">
              <div className="mb-3 flex items-start justify-between gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                  <GraduationCap size={20} />
                </span>
                <Badge variant={course.status === "published" ? "success" : "secondary"} className="capitalize">{course.status}</Badge>
              </div>
              <h3 className="text-base font-bold tracking-tight text-ink">{course.title}</h3>
              {course.category && <p className="mt-0.5 text-xs font-medium text-faint">{course.category}</p>}
              <p className="mt-2 flex-1 text-sm leading-relaxed text-sub">{course.description || "No description yet."}</p>
              <div className="mt-4 space-y-2 border-t border-line pt-4">
                {isPrivileged && (
                  <div className="flex gap-2">
                    <select
                      aria-label={`Employee for ${course.title}`}
                      value={enrollSelections[course.id] ?? ""}
                      onChange={(e) => setEnrollSelections((s) => ({ ...s, [course.id]: e.target.value }))}
                      className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface px-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="">Select learner</option>
                      {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                    <Button size="sm" className="shrink-0" disabled={!enrollSelections[course.id]} onClick={() => void enroll(course.id, enrollSelections[course.id] ?? "")}>Enroll</Button>
                  </div>
                )}
                {!isPrivileged && lms.selfEnrollment && myEmployee && (
                  <Button size="sm" variant="outline" className="w-full" onClick={() => void enroll(course.id, myEmployee.id)}>Enroll me</Button>
                )}
                {!isPrivileged && lms.selfEnrollment && !myEmployee && (
                  <p className="text-xs text-faint">Enroll yourself once an admin links your employee record to this email.</p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
