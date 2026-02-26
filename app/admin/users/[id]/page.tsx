import {
  fetchUserById,
  fetchSubjects,
  fetchClasses,
  fetchClassSubjects,
  fetchUserSubjects,
} from "@/lib/admin/data";
import { getAuthUser } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import ClassSubjectMatrix from "@/components/admin/ClassSubjectMatrix";

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getAuthUser();
  if (!session) redirect("/login");

  const { id } = await params;
  const userId = parseInt(id, 10);

  if (isNaN(userId)) {
    return <div className="p-6">Invalid User ID</div>;
  }

  const schoolId = session.schoolId;

  const user = await fetchUserById(userId, schoolId);

  if (!user) {
    return <div className="p-6">User not found</div>;
  }

  const [subjects, classes, classSubjects, userSubjects] = await Promise.all([
    fetchSubjects(schoolId),
    fetchClasses(),
    fetchClassSubjects(),
    fetchUserSubjects(userId, schoolId),
  ]);

  const selectedSubjectIds = userSubjects.map((us) => us.class_subject_id);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="text-sm text-black">User ID: {user.id}</p>
          <p className="text-sm text-gray-500">Role: {user.role}</p>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Authorized Subjects</h2>

        <ClassSubjectMatrix
          classes={classes}
          subjects={subjects}
          classSubjects={classSubjects}
          selectedSubjectIds={selectedSubjectIds}
          userId={user.id}
          schoolId={schoolId}
        />
      </div>
    </div>
  );
}
