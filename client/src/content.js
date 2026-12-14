// Confirmed profile details. Add location, LinkedIn, and CV link when ready.
export const profile = {
  name: 'Marwan',
  greeting: 'Hello, I’m Marwan',
  role: 'Junior Full Stack Web Developer',
  intro:
    'I build responsive web applications and interactive dashboards with React.js, Laravel, and modern JavaScript tools. I enjoy turning complex workflows into clear, practical user experiences.',
  about:
    'I’m a junior full-stack web developer focused on building responsive interfaces, interactive dashboards, and practical web applications. My projects span e-commerce, healthcare, pharmaceutical distribution, and restaurant management, giving me experience across frontend development, API integration, and data-driven workflows.',
  location: '',
  email: 'aboualymarwan@gmail.com',
  github: 'https://github.com/Marwan06',
  linkedin: '',
  cvUrl: '',
  availability: 'Junior Full Stack Web Developer'
};

export const skillGroups = [
  {
    title: 'Frontend',
    icon: 'layout',
    description: 'Building responsive interfaces for the web.',
    items: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Bootstrap']
  },
  {
    title: 'Backend',
    icon: 'server',
    description: 'Connecting interfaces to APIs and application logic.',
    items: ['PHP', 'Laravel', 'Node.js', 'Express.js']
  },
  {
    title: 'Data & workflow',
    icon: 'workflow',
    description: 'Working with persistence, APIs, and practical product flows.',
    items: ['MySQL', 'MongoDB', 'REST APIs', 'LocalStorage', 'Git']
  }
];

// Projects are loaded from MongoDB and managed through the admin dashboard.
export const projectPlaceholders = [];
