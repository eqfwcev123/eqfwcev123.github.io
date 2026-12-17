// src/app/projects/[slug]/page.tsx
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { projects } from '@/data/projects';
import ProjectGallery from '@/components/ProjectGallery';

// Add generateStaticParams
export async function generateStaticParams() {
    return projects.map((project) => ({
        slug: project.slug,
    }));
}

// Update the props interface to match Next.js 13+ page props
interface ProjectPageProps {
    params: Promise<{ slug: string }>;
    searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

const OutcomeSection = ({ outcome }: {
    outcome: string | {
        status: string;
        currentMilestones: Array<{ title: string; status: string; details: string }>;
        upcomingMilestones: Array<{ title: string; description: string }>;
        targetCompletion: string;
    }
}) => {
    if (!outcome) return null;

    // For string outcomes with multiple paragraphs
    if (typeof outcome === 'string') {
        return (
            <div className="space-y-8">
                <div className="grid gap-4">
                    {outcome.split('\n\n').map((paragraph, index) => (
                        <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                            <p className="text-gray-700 leading-relaxed">{paragraph}</p>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // For structured outcomes (like Enus.ai)
    return (
        <div className="space-y-8">
            <h3 className="text-2xl font-bold text-gray-900">Project Status</h3>

            {/* Status Badge */}
            <div className="flex items-center gap-3 mb-6">
                <span className="px-4 py-1.5 bg-blue-100 text-blue-800 rounded-full font-semibold">
                    {outcome.status}
                </span>
                {outcome.targetCompletion && (
                    <span className="text-gray-600">
                        Target Completion: {outcome.targetCompletion}
                    </span>
                )}
            </div>

            {/* Current Milestones */}
            <div className="space-y-4">
                {outcome.currentMilestones.map((milestone, index) => (
                    <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <h4 className="text-lg font-semibold text-gray-900">{milestone.title}</h4>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                milestone.status === 'Completed' 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-yellow-100 text-yellow-800'
                            }`}>
                                {milestone.status}
                            </span>
                        </div>
                        <p className="mt-2 text-gray-600">{milestone.details}</p>
                    </div>
                ))}
            </div>

            {/* Upcoming Milestones */}
            {outcome.upcomingMilestones && outcome.upcomingMilestones.length > 0 && (
                <div className="space-y-4">
                    <h4 className="text-xl font-semibold text-gray-800">Upcoming Milestones</h4>
                    {outcome.upcomingMilestones.map((milestone, index) => (
                        <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                            <h5 className="text-lg font-semibold text-gray-900 mb-2">{milestone.title}</h5>
                            <p className="text-gray-600">{milestone.description}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const ProjectPage = ({ params, searchParams }: ProjectPageProps) => {
    // Use React.use to unwrap the Promise
    const resolvedParams = React.use(params);
    const project = projects.find(p => p.slug === resolvedParams.slug);

    if (!project) {
        return (
            <main className="container mx-auto px-4 py-12">
                <h1 className="text-3xl font-bold mb-4">Project Not Found</h1>
                <p className="mb-8">Sorry, we couldn&apos;t find the project you&apos;re looking for.</p>
                <Link href="/#projects" className="text-blue-600 hover:underline">
                    &larr; Back to Projects
                </Link>
            </main>
        );
    }

    return (
        <main className="container mx-auto px-4 py-12 max-w-4xl">
            {/* Header Section */}
            <div className="mb-12">
                {project.period && (
                    <p className="text-sm font-medium text-orange-600 mb-2">{project.period}</p>
                )}
                <h1 className="text-4xl font-bold mb-4">{project.title}</h1>
                <p className="text-xl text-gray-600 mb-6">{project.description}</p>

                {/* Technologies */}
                <div className="flex flex-wrap gap-2 mb-6">
                    {project.technologies.map((tech, index) => (
                        <span
                            key={index}
                            className="px-3 py-1 bg-gray-200 rounded-full text-sm text-gray-700"
                        >
                            {tech}
                        </span>
                    ))}
                </div>
            </div>

            {/* Demo video */}
            {project.videoId && (
                <div className="mb-12 aspect-video w-full overflow-hidden rounded-lg border border-gray-200 bg-black">
                    <iframe
                        className="h-full w-full"
                        src={`https://www.youtube-nocookie.com/embed/${project.videoId}?rel=0`}
                        title={`${project.title} demo video`}
                        loading="lazy"
                        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                    />
                </div>
            )}

            {/* What I built and the hard problem */}
            {(project.role || project.hardProblem) && (
                <div className="grid gap-6 mb-12">
                    {project.role && (
                        <section className="bg-white p-6 rounded-lg border border-gray-200">
                            <h2 className="text-xl font-bold mb-3">What I built</h2>
                            <ul className="list-disc list-inside space-y-2 text-gray-700">
                                {project.role.map((item, index) => (
                                    <li key={index}>{item}</li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {project.hardProblem && (
                        <section className="bg-white p-6 rounded-lg border border-gray-200">
                            <h2 className="text-xl font-bold mb-1">Hard problem</h2>
                            <p className="text-lg font-semibold text-orange-600 mb-4">{project.hardProblem.title}</p>
                            <dl className="space-y-4 text-gray-700">
                                <div>
                                    <dt className="font-semibold text-gray-900">Problem</dt>
                                    <dd className="leading-relaxed">{project.hardProblem.problem}</dd>
                                </div>
                                <div>
                                    <dt className="font-semibold text-gray-900">What I did</dt>
                                    {Array.isArray(project.hardProblem.approach) ? (
                                        <dd>
                                            <ul className="list-disc list-outside ml-5 space-y-2 leading-relaxed">
                                                {project.hardProblem.approach.map((step, index) => (
                                                    <li key={index}>{step}</li>
                                                ))}
                                            </ul>
                                        </dd>
                                    ) : (
                                        <dd className="leading-relaxed">{project.hardProblem.approach}</dd>
                                    )}
                                </div>
                                <div>
                                    <dt className="font-semibold text-gray-900">Result</dt>
                                    <dd className="leading-relaxed">{project.hardProblem.result}</dd>
                                </div>
                            </dl>
                        </section>
                    )}
                </div>
            )}

            {/* Project Image */}
            {project.imgSrc && (
                <div className="relative w-full h-[400px] mb-12 rounded-lg overflow-hidden shadow-lg">
                    <Image
                        src={project.imgSrc}
                        alt={project.title}
                        fill
                        style={{ objectFit: 'cover' }}
                        className="rounded-lg"
                    />
                </div>
            )}

            {/* Project Details */}
            {project.details && (
                <div className="space-y-12">
                    {/* Repository Links */}
                    {project.details.links && project.details.links.length > 0 && (
                        <div className="mb-12">
                            <h2 className="text-2xl font-bold mb-6">Links</h2>
                            <div className="flex flex-wrap gap-4">
                                {project.details.links.map((link, index) => (
                                    <a
                                        key={index}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center px-4 py-2 bg-gray-50 hover:bg-gray-100 
                                            border border-gray-200 rounded-lg text-blue-600 hover:text-blue-700 
                                            transition-colors duration-200"
                                    >
                                        <span className="mr-2">{link.title}</span>
                                        <svg 
                                            className="w-4 h-4" 
                                            fill="none" 
                                            stroke="currentColor" 
                                            viewBox="0 0 24 24"
                                        >
                                            <path 
                                                strokeLinecap="round" 
                                                strokeLinejoin="round" 
                                                strokeWidth={2} 
                                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                            />
                                        </svg>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Overview */}
                    {project.details.overview && (
                        <section>
                            <h2 className="text-2xl font-bold mb-4">Overview</h2>
                            <p className="text-gray-700 leading-relaxed">{project.details.overview}</p>
                        </section>
                    )}

                    {/* Challenges */}
                    {project.details.challenges && project.details.challenges.length > 0 && (
                        <section>
                            <h2 className="text-2xl font-bold mb-4">Challenges</h2>
                            <ul className="list-disc list-inside space-y-2 text-gray-700">
                                {project.details.challenges.map((challenge, index) => (
                                    <li key={index} className="leading-relaxed">{challenge}</li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {/* Solutions */}
                    {project.details.solutions && project.details.solutions.length > 0 && (
                        <section>
                            <h2 className="text-2xl font-bold mb-4">Solutions</h2>
                            <ul className="list-disc list-inside space-y-2 text-gray-700">
                                {project.details.solutions.map((solution, index) => (
                                    <li key={index} className="leading-relaxed">{solution}</li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {/* Technical Details */}
                    {project.details.technicalDetails && project.details.technicalDetails.length > 0 && (
                        <section>
                            <h2 className="text-2xl font-bold mb-6">Technical Details</h2>
                            <div className="space-y-8">
                                {project.details.technicalDetails.map((section, index) => (
                                    <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                        <h3 className="text-xl font-semibold mb-4 text-gray-900">{section.title}</h3>
                                        <ul className="space-y-3">
                                            {section.points.map((point, pointIndex) => (
                                                <li key={pointIndex} className="flex items-start space-x-3">
                                                    <div className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                                                    <span className="text-gray-700 leading-relaxed">{point}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Gallery */}
                    {project.details.gallery && project.details.gallery.length > 0 && (
                        <section>
                            <h2 className="text-2xl font-bold mb-6">Project Gallery</h2>
                            <ProjectGallery gallery={project.details.gallery} />
                        </section>
                    )}

                    {/* Outcome */}
                    {project.details.outcome && (
                        <section>
                            <h2 className="text-2xl font-bold mb-4">Outcome</h2>
                            <OutcomeSection outcome={project.details.outcome} />
                        </section>
                    )}
                </div>
            )}

            {/* Navigation */}
            <div className="mt-16 pt-8 border-t">
                <Link
                    href={project.archived ? "/archive" : "/#projects"}
                    className="text-blue-600 hover:underline inline-flex items-center"
                >
                    <span className="mr-2">&larr;</span>
                    {project.archived ? "Back to Archive" : "Back to Projects"}
                </Link>
            </div>
        </main>
    );
};

export default ProjectPage;