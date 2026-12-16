"use client";
import { motion } from "motion/react";
import Link from "next/link";
import { Briefcase, Calendar, MapPin } from "lucide-react";
import { useInView } from "@/hooks/useInView";
import { workProjects } from "@/data/projects";

interface Job {
  role: string;
  company: string;
  period: string;
  location: string;
  points: string[];
  projectSlugs: string[];
}

const jobs: Job[] = [
  {
    role: "Robotics Software Engineer",
    company: "KASE Robotics",
    period: "Mar 2026 – Present",
    location: "Hong Kong",
    points: [
      "Working on a web system for running fleets of autonomous mobile robots over MQTT and VDA5050: the Django server, the Flutter web client and a robot simulator",
      "Set up how the server runs on site: automatic restarts, health checks, releases with rollback and nightly backups",
    ],
    projectSlugs: ["robot-fleet-management"],
  },
  {
    role: "Software Engineer",
    company: "LSCM Research & Development Centre",
    period: "Oct 2020 – Feb 2026",
    location: "Hong Kong",
    points: [
      "Built a computer vision system for checking concrete test cubes with Mask R-CNN and OpenCV, cutting check time from about 40s to 10s per cube",
      "Wrote the backend for a traffic signal system that changes timing based on camera detections, with a fallback to local control",
      "Built Flutter apps: a dashboard for outdoor sensors, and a beacon-based app that warns visually impaired pedestrians about approaching cars",
      "Built a camera system that flags changes in water color near construction sites",
    ],
    projectSlugs: [
      "autonomous-defect-inspection",
      "smart-traffic-control",
      "ssdms",
      "ibb-beacon-scanning",
      "color-change-detection",
    ],
  },
];

export function Experience() {
  const [ref, inView] = useInView({ threshold: 0.1 });

  return (
    <section id="experience" ref={ref} className="py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-4xl font-bold mb-8"
        >
          Experience
        </motion.h2>

        <div className="space-y-4">
          {jobs.map((job, index) => {
            const projects = job.projectSlugs
              .map((slug) => workProjects.find((p) => p.slug === slug))
              .filter((p) => p !== undefined);

            return (
              <motion.div
                key={job.company}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.1 + index * 0.1 }}
                className="bg-white rounded-3xl p-8 border border-gray-200"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 shrink-0 bg-orange-100 rounded-2xl flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{job.role}</h3>
                      <p className="text-gray-600">{job.company}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {job.period}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {job.location}
                    </span>
                  </div>
                </div>

                <ul className="list-disc pl-5 space-y-2 text-gray-700 mb-6">
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-2">
                  {projects.map((project) => (
                    <Link
                      key={project.slug}
                      href={`/projects/${project.slug}`}
                      className="text-xs px-3 py-1 rounded-full bg-orange-50 text-orange-700 hover:bg-orange-100 transition-colors"
                    >
                      {project.title}
                    </Link>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
