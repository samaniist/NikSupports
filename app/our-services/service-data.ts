export const serviceGroups = [
  {
    id: 'specialist-support', number: '01', title: 'Specialist Support', motto: 'Understanding first.', description: 'Clarity, connection and practical strategies, shaped around the person.', tone: 'forest',
    items: [
      {id: 'positive-behaviour-support', title: 'Positive Behaviour Support', description: 'Understanding your needs, communication and environment, and developing practical strategies that support your choices, comfort and quality of life.'},
      {id: 'support-coordination', title: 'Support Coordination & Specialist Support Coordination — Level 3', description: 'Making sense of your plan, connecting with providers and bringing your supports together, including when your circumstances are complex.'},
      {id: 'psychosocial-recovery-coaching', title: 'Psychosocial Recovery Coaching', description: 'Working alongside you on everyday routines, relationships, confidence and the recovery goals that matter to you.'},
    ],
  },
  {
    id: 'therapy-allied-health', number: '02', title: 'Therapy & Allied Health', motto: 'More ways to connect.', description: 'Support for communication, participation and the skills that matter in daily life.', tone: 'sage',
    items: [
      {id: 'therapy-assistance', title: 'Therapy Assistance & Allied Health Assistance', description: 'Practising skills in everyday settings under the guidance of your treating allied health professional and within your agreed therapy program.'},
      {id: 'occupational-therapy', title: 'Occupational Therapy', description: 'Exploring practical ways to support everyday activities, independence and participation at home and in the community.'},
      {id: 'speech-pathology', title: 'Speech Pathology', description: 'Support with communication, expressing your needs and connecting with others, including exploring communication tools where appropriate.'},
      {id: 'social-work', title: 'Social Work', description: 'Support with personal and family challenges, connecting with community services and navigating changes in your life.'},
      {id: 'key-worker-support', title: 'Key Worker Support', description: 'A consistent point of contact to help children and families bring goals, strategies and supports together across everyday routines.'},
    ],
  },
  {
    id: 'everyday-life-community', number: '03', title: 'Everyday Life & Community', motto: 'Space for your life.', description: 'Practical help and meaningful experiences, with room for your own choices.', tone: 'peach',
    items: [
      {id: 'daily-living-support', title: 'Support Workers & Daily Living Support', description: 'Practical assistance with personal care, household routines, appointments and the activities that make up your day.'},
      {id: 'social-community-participation', title: 'Social & Community Participation', description: 'Support to spend time with others, explore interests, attend activities and feel more connected to your community.'},
      {id: 'habit-coaching', title: 'Habit Coaching & Everyday Skills', description: 'Breaking personal goals into manageable steps and practising routines in a way that works for you.'},
      {id: 'day-programs', title: 'Day Programs, Groups & Activities', description: 'Opportunities to get creative, try something new and enjoy time with others, with room for different interests and ways of joining in.'},
      {id: 'cleaning-gardening', title: 'Cleaning & Gardening', description: 'Practical help to care for your home and outdoor spaces, guided by your needs and preferences.'},
      {id: 'life-transitions', title: 'Life Transitions, Study & Employment Support', description: 'Help preparing for changes, exploring opportunities and building everyday skills for your next chapter.'},
    ],
  },
] as const;

export const servicePath = (id: string) => '/our-services#' + id;
