import { auth, signOut } from "@/auth";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bishopric Dashboard | Sacrament Meeting Planner",
  description: "Manage sacrament meeting schedules and details.",
};

export default async function AdminPage() {
  await connection();

  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="mb-4 text-3xl font-bold">Bishopric Dashboard</h1>

      <p className="mb-8 text-gray-600">Welcome, {session.user.email}.</p>

      <section className="rounded-lg border p-6">
        <h2 className="mb-2 text-xl font-semibold">Meeting Management</h2>

        <p className="text-gray-600">
          You are signed in. This is your protected administration area.
        </p>
      </section>

      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/login" });
        }}
      >
        <button
          type="submit"
          className="mt-6 rounded-md bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
        >
          Sign Out
        </button>
      </form>
    </main>
  );
}
