import home from './portfolio-home.json' with { type: 'json' };

export const { selectedWork } = home;
const { remote, relocation } = home;

export const profile = {
    fullName: home.fullName,
    monogram: 'YK',
    headline: home.headline,
    subheadline: home.subheadline,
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
        location: home.location,
    },
    contact: {
        email: home.email,
        github: 'https://github.com/youss8',
        githubHandle: 'youss8',
        linkedin: 'https://www.linkedin.com/in/youssef-kharbout',
        repoUrl: home.repoUrl,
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
