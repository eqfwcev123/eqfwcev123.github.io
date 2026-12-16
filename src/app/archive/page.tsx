import Link from "next/link";
import type { Metadata } from "next";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Project archive",
};

export default function ArchivePage() {
  const archived = projects.filter((project) => project.archived);

  return (
    <main className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-4xl font-bold mb-2">Project archive</h1>
      <p className="text-gray-600 mb-10">
        Earlier projects from my time at LSCM Research &amp; Development Centre (2020 – 2026).
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {archived.map((project) => (
          <Link
            key={project.slug}
            href={`/projects/${project.slug}`}
            className="block bg-white rounded-2xl p-6 border border-gray-200 hover:border-orange-300 transition-colors group"
          >
            {project.period && (
              <p className="text-xs font-medium text-orange-600 mb-2">{project.period}</p>
            )}
            <h2 className="text-lg font-bold mb-2 group-hover:text-orange-600 transition-colors">
              {project.title}
            </h2>
            <p className="text-sm text-gray-600 mb-4">{project.description}</p>
            <div className="flex flex-wrap gap-2">
              {project.technologies.slice(0, 4).map((tech) => (
                <span key={tech} className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-700">
                  {tech}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-16 pt-8 border-t">
        <Link href="/#projects" className="text-blue-600 hover:underline inline-flex items-center">
          <span className="mr-2">&larr;</span>
          Back to Projects
        </Link>
      </div>
    </main>
  );
}
