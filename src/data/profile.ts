export const selectedWork = {
    tracking: {
        title: 'Project, donor and funding tracking',
        summary:
            'Built the Laravel backend, tabbed workflows and automated tests for Hope Center’s first shared system for projects, donors, indicators and funding. Nearly 20 people across five teams used it.',
        href: '/systems/03-portfolio-kpi-engine/',
        demoHref: '/systems/03-portfolio-kpi-engine/#kpi-cockpit',
    },
    hr: {
        title: 'HR lifecycle and leave approvals',
        summary:
            'Co-built the core and interface for Hope Center’s first digital HR workflows. Five HR colleagues and about 50 staff used it for contracts, employee records and leave.',
        href: '/systems/02-hr-lifecycle-crm/',
        demoHref: '/systems/02-hr-lifecycle-crm/#leave-engine',
    },
};

const remote = 'Open to remote work from February 2027';
const relocation = 'Targeting Germany relocation in late 2027 or early 2028';

export const profile = {
    fullName: 'Youssef Kharbout',
    monogram: 'YK',
    headline: 'TALL Stack Developer',
    subheadline:
        'I build workflow software with Tailwind CSS, Alpine.js, Laravel and Livewire. At Hope Center, I helped move project tracking and HR into shared web applications.',
    pillars: [
        {
            title: 'Rules that hold across interfaces',
            summary:
                'I model data and workflow rules so the interface, background jobs and reporting use the same decisions.',
        },
        {
            title: 'Workflows everyone can follow',
            summary:
                'I turn handoffs spread across documents, email and spreadsheets into visible steps with clear responsibilities.',
        },
        {
            title: 'Tests for the cases that matter',
            summary:
                'I write automated checks for permissions, concurrent requests, retries and reporting totals.',
        },
    ],
    availability: {
        month: 'February 2027',
        badge: 'Remote from February 2027',
        remote,
        relocation,
        mobility: `${remote}. ${relocation}.`,
        careerFocus:
            'I build and maintain Laravel and Livewire applications for operational teams.',
        location: 'Aleppo, Syria',
    },
    contact: {
        email: 'youssefkharbout3@gmail.com',
        github: 'https://github.com/youss8',
        githubHandle: 'youss8',
        linkedin: 'https://www.linkedin.com/in/youssef-kharbout',
        repoUrl: 'https://github.com/youss8/kharbout-works',
        portfolioUrl: 'https://kharbout-works.vercel.app/',
        englishCertificateUrl: 'https://cert.efset.org/en/sdshxV',
    },
    experience: [
        {
            role: 'Full-Stack Web Developer & IT Systems Specialist',
            defaultOrgLabel: 'Hope Center',
            period: 'Nov 2024 – present (scheduled end Jan 2027)',
            location: 'Aleppo, Syria',
            highlights: [
                'Tracking: built the Laravel backend, routes, tabbed interface and automated tests for a shared system that replaced spreadsheets, email and verbal handoffs for nearly 20 colleagues in management, finance, MEAL, PR and project teams.',
                'HR lifecycle: co-built the core structure and interface for the first digital contracts, employee records and leave workflows before the RMS implementation. Five HR colleagues and about 50 staff used the system.',
            ],
        },
    ],
    education: [
        {
            degree: 'Computer Science Engineer',
            institution: 'University of Aleppo',
            details: 'September 2025 · Five-year degree',
        },
    ],
    certifications: [
        { name: 'Critical Thinking & Creative Thinking', issuer: 'IBM' },
        { name: 'AI Prompting Specialization', issuer: 'Google' },
        { name: 'Training of Trainers (TOT) Certification', issuer: 'Leadership & Facilitation' },
    ],
    languages: [
        { name: 'Arabic', level: 'Native', cefr: 'Native' },
        { name: 'English', level: 'C1 (EF SET)', cefr: 'C1' },
        { name: 'German', level: 'A1.2 course in progress, studying toward B1', cefr: 'A1.2' },
        { name: 'French', level: 'Beginner', cefr: 'A1' },
    ],
    leadership: {
        title: 'Youth leadership and training facilitation',
        sections: [
            'Scout youth leader since 2015. I mentor young people and lead training workshops.',
        ],
    },
    coreStack: {
        languages: ['PHP', 'SQL', 'JavaScript', 'TypeScript'],
        backendAndData: ['Laravel', 'MySQL', 'PostgreSQL'],
        frontendAndUx: ['Livewire', 'Alpine.js', 'Tailwind CSS', 'React'],
        aiAndQuality: ['Pest', 'PHPUnit', 'Playwright', 'Larastan', 'Git'],
    },
};
