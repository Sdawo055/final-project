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
  featured?: boolean
}

export const jobs: Job[] = [
  {
    id: 'linear', company: 'Linear', logo: 'L', logoTone: 'bg-violet-500/15 text-violet-300', role: 'Senior Frontend Engineer', location: 'Remote · North America', salary: '$165k – $205k', posted: '2h ago', qualification: 94, vibe: 91,
    matched: ['React', 'TypeScript', 'Design systems', 'Next.js'], missing: ['GraphQL'], summary: 'Build the tools that make software teams feel focused. Small teams, thoughtful craft, and a remote-first culture.', featured: true,
  },
  {
    id: 'vercel', company: 'Vercel', logo: '▲', logoTone: 'bg-zinc-700/60 text-white', role: 'Product Engineer', location: 'Remote · US', salary: '$170k – $220k', posted: '5h ago', qualification: 86, vibe: 88,
    matched: ['Next.js', 'React', 'TypeScript', 'Product thinking'], missing: ['Edge runtime'], summary: 'Help developers ship delightful web experiences. Own product surfaces end to end with a team that cares about the details.',
  },
  {
    id: 'arc', company: 'Arc', logo: 'A', logoTone: 'bg-cyan-500/10 text-cyan-300', role: 'Full-Stack Developer', location: 'Hybrid · Brooklyn, NY', salary: '$145k – $180k', posted: '1d ago', qualification: 68, vibe: 74,
    matched: ['React', 'Node.js', 'PostgreSQL'], missing: ['Python', 'AWS'], summary: 'Make the internet work for people again. Join a growing product team building a better way to browse.',
  },
]

export const roleOptions = ['Frontend', 'Backend', 'Full-Stack', 'Data / AI', 'DevOps']
export const techOptions = ['React', 'TypeScript', 'Next.js', 'Node.js', 'Python', 'SQL', 'Docker', 'PostgreSQL', 'Figma', 'AI / LLMs', 'Open source', 'Design systems']
export const dislikeOptions = ['Legacy systems', 'On-call rotations', 'Java', 'PHP', 'Ad tech', 'High-travel roles', 'Strict office hours']
