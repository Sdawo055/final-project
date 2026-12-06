export type JobRequirement = {
  name: string
  evidenceTerms: string[]
  relevance: string
  projectBrief: string
  resourceLabel: string
  resourceUrl: string
  certification?: { label: string; url: string }
}

export type Job = {
  id: string
  company: string
  logo: string
  logoTone: string
  role: string
  location: string
  salary: string
  posted: string
  qualification: number
  vibe: number
  matched: string[]
  missing: string[]
  summary: string
  description: string
  requiredQualifications: JobRequirement[]
  preferredQualifications: JobRequirement[]
  featured?: boolean
}

export const jobs: Job[] = [
  {
    id: 'linear', company: 'Linear', logo: 'L', logoTone: 'bg-violet-500/15 text-violet-300', role: 'Senior Frontend Engineer', location: 'Remote · North America', salary: '$165k – $205k', posted: '2h ago', qualification: 94, vibe: 91,
    matched: ['React', 'TypeScript', 'Design systems', 'Next.js'], missing: ['GraphQL'], summary: 'Build the tools that make software teams feel focused. Small teams, thoughtful craft, and a remote-first culture.',
    description: 'Shape fast, polished interfaces for software teams. This role pairs senior React and TypeScript craft with thoughtful product collaboration, reusable UI patterns, and data from GraphQL APIs.', featured: true,
    requiredQualifications: [
      { name: 'React', evidenceTerms: ['React', 'React.js'], relevance: 'The product is built from interactive, stateful frontend surfaces.', projectBrief: 'ship an interactive React feature with keyboard support and component tests.', resourceLabel: 'React Learn', resourceUrl: 'https://react.dev/learn' },
      { name: 'TypeScript', evidenceTerms: ['TypeScript'], relevance: 'The role relies on clear contracts across a large frontend codebase.', projectBrief: 'model a feature with strict TypeScript types and document the boundary cases.', resourceLabel: 'TypeScript Handbook', resourceUrl: 'https://www.typescriptlang.org/docs/handbook/intro.html' },
      { name: 'GraphQL', evidenceTerms: ['GraphQL', 'Apollo Client', 'Relay'], relevance: 'The job brief specifically calls for integrating product interfaces with GraphQL data.', projectBrief: 'add a typed GraphQL query, loading and error states, and a small testable data view.', resourceLabel: 'GraphQL Learn', resourceUrl: 'https://graphql.org/learn/' },
    ],
    preferredQualifications: [
      { name: 'Design systems', evidenceTerms: ['design system', 'component library', 'design tokens', 'Storybook'], relevance: 'Reusable, consistent interface patterns are central to the product experience.', projectBrief: 'publish two accessible components with documented variants and a Storybook example.', resourceLabel: 'Storybook design systems guide', resourceUrl: 'https://storybook.js.org/tutorials/design-systems-for-developers/' },
      { name: 'Accessibility', evidenceTerms: ['accessibility', 'WCAG', 'a11y', 'screen reader'], relevance: 'Accessible controls make dense workflow tools usable by more people.', projectBrief: 'audit one workflow for keyboard and screen-reader use, then document and fix the findings.', resourceLabel: 'W3C accessibility fundamentals', resourceUrl: 'https://www.w3.org/WAI/fundamentals/accessibility-intro/' },
    ],
  },
  {
    id: 'vercel', company: 'Vercel', logo: '▲', logoTone: 'bg-zinc-700/60 text-white', role: 'Product Engineer', location: 'Remote · US', salary: '$170k – $220k', posted: '5h ago', qualification: 86, vibe: 88,
    matched: ['Next.js', 'React', 'TypeScript', 'Product thinking'], missing: ['Edge runtime'], summary: 'Help developers ship delightful web experiences. Own product surfaces end to end with a team that cares about the details.',
    description: 'Own developer-facing product experiences from problem framing through launch. The role combines React and Next.js engineering, product judgment, and practical understanding of serverless and edge execution.',
    requiredQualifications: [
      { name: 'Next.js', evidenceTerms: ['Next.js', 'NextJS'], relevance: 'The product surfaces are built with Next.js and its App Router conventions.', projectBrief: 'ship a server-rendered Next.js feature with accessible loading and error states.', resourceLabel: 'Next.js Learn', resourceUrl: 'https://nextjs.org/learn' },
      { name: 'React', evidenceTerms: ['React', 'React.js'], relevance: 'The role requires building and maintaining interactive React product interfaces.', projectBrief: 'build and test a reusable React interaction that solves one user-reported problem.', resourceLabel: 'React Learn', resourceUrl: 'https://react.dev/learn' },
      { name: 'Product thinking', evidenceTerms: ['product discovery', 'product thinking', 'customer interviews', 'roadmap ownership', 'user research'], relevance: 'Product engineers here identify user problems and make trade-offs, not only implement tickets.', projectBrief: 'write a one-page problem brief from three user conversations, then prototype and test the smallest useful solution.', resourceLabel: 'Nielsen Norman Group UX articles', resourceUrl: 'https://www.nngroup.com/articles/' },
    ],
    preferredQualifications: [
      { name: 'Edge runtime', evidenceTerms: ['edge runtime', 'Vercel Edge', 'edge functions', 'edge middleware'], relevance: 'The team builds tools that run close to users and values sound runtime trade-offs.', projectBrief: 'move one latency-sensitive endpoint to an edge runtime and report cold-start, region, and API trade-offs.', resourceLabel: 'Vercel runtime documentation', resourceUrl: 'https://vercel.com/docs/functions/runtimes/edge' },
      { name: 'Web performance', evidenceTerms: ['Core Web Vitals', 'web performance', 'bundle size', 'performance budget'], relevance: 'Fast page loads and responsive interactions are part of the developer experience.', projectBrief: 'measure a real page, set a performance budget, and document before-and-after results.', resourceLabel: 'web.dev performance', resourceUrl: 'https://web.dev/learn/performance/' },
    ],
  },
  {
    id: 'arc', company: 'Arc', logo: 'A', logoTone: 'bg-cyan-500/10 text-cyan-300', role: 'Full-Stack Developer', location: 'Hybrid · Brooklyn, NY', salary: '$145k – $180k', posted: '1d ago', qualification: 68, vibe: 74,
    matched: ['React', 'Node.js', 'PostgreSQL'], missing: ['Python', 'AWS'], summary: 'Make the internet work for people again. Join a growing product team building a better way to browse.',
    description: 'Build reliable browser and web-product features across the interface and service layers. The role calls for React, Node.js, and PostgreSQL, with Python and AWS experience useful for data and infrastructure work.',
    requiredQualifications: [
      { name: 'React', evidenceTerms: ['React', 'React.js'], relevance: 'The browser product depends on polished, interactive user interfaces.', projectBrief: 'build a small browser-like interaction in React and cover its key states with component tests.', resourceLabel: 'React Learn', resourceUrl: 'https://react.dev/learn' },
      { name: 'Node.js', evidenceTerms: ['Node.js', 'NodeJS'], relevance: 'The product team ships JavaScript services alongside its frontend work.', projectBrief: 'implement a validated Node.js API endpoint with tests, timeouts, and clear failure responses.', resourceLabel: 'Node.js Learn', resourceUrl: 'https://nodejs.org/en/learn' },
      { name: 'PostgreSQL', evidenceTerms: ['PostgreSQL', 'Postgres'], relevance: 'Persistent product data needs careful relational modeling and safe queries.', projectBrief: 'design a small PostgreSQL schema, add parameterized queries, and document one index decision.', resourceLabel: 'PostgreSQL tutorial', resourceUrl: 'https://www.postgresql.org/docs/current/tutorial.html' },
    ],
    preferredQualifications: [
      { name: 'Python', evidenceTerms: ['Python'], relevance: 'Python can support the team’s data, automation, and service tooling.', projectBrief: 'write a typed Python data-processing utility with tests and a short usage guide.', resourceLabel: 'The Python tutorial', resourceUrl: 'https://docs.python.org/3/tutorial/' },
      { name: 'AWS', evidenceTerms: ['AWS', 'Amazon Web Services'], relevance: 'Cloud deployment experience can help you own a feature through production operations.', projectBrief: 'deploy a small service to AWS and document its access boundaries, monitoring, and rollback plan.', resourceLabel: 'AWS Skill Builder', resourceUrl: 'https://skillbuilder.aws/', certification: { label: 'AWS Certified Developer – Associate', url: 'https://aws.amazon.com/certification/certified-developer-associate/' } },
    ],
  },
]

export const roleOptions = ['Frontend', 'Backend', 'Full-Stack', 'Data / AI', 'DevOps']
export const techOptions = ['React', 'TypeScript', 'Next.js', 'Node.js', 'Python', 'SQL', 'Docker', 'PostgreSQL', 'Figma', 'AI / LLMs', 'Open source', 'Design systems']
export const dislikeOptions = ['Legacy systems', 'On-call rotations', 'Java', 'PHP', 'Ad tech', 'High-travel roles', 'Strict office hours']
