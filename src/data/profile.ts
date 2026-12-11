import portraitUrl from '../assets/alex-elbaum-8bit.png';

export type Theme = 'dark' | 'light';

export type FileLang = 'md' | 'json' | 'sh';

export interface PortfolioFile {
  id: string;
  name: string;
  lang: FileLang;
  content: string;
}

export const PROFILE = {
  name: 'Alex Elbaum',
  handle: 'alex0x90',
  photoUrl: portraitUrl,
  focus: ['Linux', 'Windows', 'Cloud', 'AI agents'],
  links: {
    github: 'https://github.com/alex0x90',
    linkedin: 'https://www.linkedin.com/in/alex-e-69b94861/',
    medium: 'https://medium.com/@alexelbaum',
  },
};

export const WHOAMI = `${PROFILE.name}: Cybersecurity specialist, defending and protecting systems across ${PROFILE.focus.join(', ')}`;

export const PROJECTS = [
  { name: 'TI', summary: 'automated threat intel feed', url: 'https://alex0x90.github.io/TI/' },
  { name: 'hide_ebpf', summary: 'eBPF syscall-rewriting research', url: 'https://github.com/alex0x90/hide_ebpf' },
];

const README = `# Alex Elbaum
> Cybersecurity researcher

I work in cybersecurity, defending and protecting many kinds of systems: corporate networks, Linux and Windows servers, cloud environments and, more recently, AI agents.

My path took me from the SOC, through threat hunting and incident response at a bank, to security research. Along the way I learned that good defence starts with understanding the attack. So I study how real techniques work, then turn what I find into detections, hardening and tools that teams can rely on every day.

More recently I have been working with AI agents, from both sides. I look at what an agent can reach, which tools and data it is trusted with, and how an attacker could turn it against its owner through prompt injection or over-broad permissions. I also build with LLMs myself: my TI feed uses one to summarize new threats and map them to MITRE ATT&CK.

## What I do
- **Linux**: kernel visibility with eBPF, and detection for rootkits that hide there
- **Windows**: Active Directory attack paths (CRTP) and purple team exercises
- **Cloud**: AWS posture reviews across IAM, S3, EC2, RDS and Bedrock
- **AI agents**: reviewing what agents can reach, and how they can be misused

## Work with me
Open to consulting. Open [contact.sh](contact.sh), or type \`contact\` in the terminal below.

## Off the clock
I am a skipper. When I am not at a keyboard, I am out on the water at the helm of a sailboat.

Based in Jerusalem
Languages: English, Russian, Hebrew
`;

const PROJECTS_JSON = `[
  {
    "name": "TI",
    "what": "Automated threat intel feed. New threats are collected daily, summarized by an LLM and mapped to MITRE ATT&CK with detections.",
    "stack": ["Python", "LLM", "MITRE ATT&CK"],
    "live": "https://alex0x90.github.io/TI/",
    "source": "https://github.com/alex0x90/TI"
  },
  {
    "name": "hide_ebpf",
    "what": "Research into how eBPF programs can rewrite syscalls on the fly, with a playbook for catching it.",
    "stack": ["C", "eBPF CO-RE", "Linux kernel"],
    "writeup": "https://medium.com/@alexelbaum/ebpf-adventures-learning-how-syscalls-can-be-modified-on-the-fly-dfe87fc4680f",
    "source": "https://github.com/alex0x90/hide_ebpf"
  }
]
`;

const WRITING = `# Writing

## eBPF Adventures: learning how syscalls can be modified on the fly
Dec 2025 · [Read on Medium](https://medium.com/@alexelbaum/ebpf-adventures-learning-how-syscalls-can-be-modified-on-the-fly-dfe87fc4680f)

## Monitoring Bash readline with eBPF CO-RE and LLM assistance
Jun 2025 · [Read on Medium](https://medium.com/@alexelbaum/monitoring-bashs-readline-with-ebpf-co-re-llm-assistance-536ab57c9b22)

More at [medium.com/@alexelbaum](${PROFILE.links.medium})
`;

const CONTACT = `#!/bin/sh
# Open to consulting work: Linux, Windows, cloud and AI agent security.
# LinkedIn is the fastest way to reach me.

open ${PROFILE.links.linkedin}
open ${PROFILE.links.github}
open ${PROFILE.links.medium}
`;

export const FILES: PortfolioFile[] = [
  { id: 'readme', name: 'README.md', lang: 'md', content: README },
  { id: 'projects', name: 'projects.json', lang: 'json', content: PROJECTS_JSON },
  { id: 'writing', name: 'writing.md', lang: 'md', content: WRITING },
  { id: 'contact', name: 'contact.sh', lang: 'sh', content: CONTACT },
];
