export interface RoleTemplate {
  subject: string;
  body: string;
}

const DEFAULT_SUBJECT = "Application for {{position}} | {{experience}} Experience";

export const ROLE_TEMPLATES: Record<string, RoleTemplate> = {
  "Frontend Developer": {
    subject: DEFAULT_SUBJECT,
    body: `Dear Hiring Team,

I am writing to express my interest in the **{{position}}** opportunity at **{{companyName}}**.

Currently, I am working with **{{currentCompany}}**, where I have contributed to building scalable, production-ready web applications, clean UI architectures, and seamless user experiences.

**Quick Profile Summary:**
• **Position / Role:** {{position}}
• **Total Experience:** {{experience}}
• **Frontend:** React.js, Next.js, TypeScript, JavaScript, Redux Toolkit, Tailwind CSS
• **Backend & Integration:** Node.js, Express.js, MongoDB, REST API Integration
• **Tools & AI:** Git, GitHub, Figma, Cursor, ChatGPT

I am actively exploring full-time opportunities where I can leverage my technical expertise to build impactful frontend applications.

Please find my resume attached for your consideration. I would welcome the opportunity to discuss how my skills align with your team.

**Thanks & Regards**
{{candidateName}}`,
  },

  "Backend Developer": {
    subject: DEFAULT_SUBJECT,
    body: `Dear Hiring Team,

I am writing to express my interest in the **{{position}}** opportunity at **{{companyName}}**.

Currently, I am working with **{{currentCompany}}**, where I have contributed to designing scalable REST APIs, role-based access control, authentication flows, and database-driven backend workflows.

**Quick Profile Summary:**
• **Position / Role:** {{position}}
• **Total Experience:** {{experience}}
• **Backend:** Node.js, Express.js, REST APIs, JWT / OAuth2, Microservices Architecture
• **Databases & Caching:** MongoDB, Mongoose, PostgreSQL, Redis
• **Tools & DevOps:** Git, GitHub, Docker, Postman, Vercel, Cursor, ChatGPT

I am actively exploring full-time opportunities where I can leverage my backend engineering skills to build reliable, high-performance APIs and services.

Please find my resume attached for your consideration. I would welcome the opportunity to discuss how my skills align with your team.

**Thanks & Regards**
{{candidateName}}`,
  },

  "MERN Stack Developer": {
    subject: DEFAULT_SUBJECT,
    body: `Dear Hiring Team,

I am writing to express my interest in the **{{position}}** opportunity at **{{companyName}}**.

Currently, I am working with **{{currentCompany}}**, where I have contributed to end-to-end web applications—building responsive React/Next.js interfaces, scalable Node.js/Express APIs, and MongoDB data models.

**Quick Profile Summary:**
• **Position / Role:** {{position}}
• **Total Experience:** {{experience}}
• **Frontend:** React.js, Next.js, TypeScript, JavaScript, Redux Toolkit, Tailwind CSS
• **Backend & Database:** Node.js, Express.js, MongoDB, Mongoose, REST APIs, JWT / OAuth2
• **Tools & AI:** Git, GitHub, Figma, Postman, Vercel, Cursor, ChatGPT

I am actively exploring full-time opportunities where I can leverage my MERN stack expertise to deliver impactful full-stack products.

Please find my resume attached for your consideration. I would welcome the opportunity to discuss how my skills align with your team.

**Thanks & Regards**
{{candidateName}}`,
  },

  "MEAN Stack Developer": {
    subject: DEFAULT_SUBJECT,
    body: `Dear Hiring Team,

I am writing to express my interest in the **{{position}}** opportunity at **{{companyName}}**.

Currently, I am working with **{{currentCompany}}**, where I have contributed to enterprise web applications—building modular UI components, role-based dashboards, REST API integrations, and scalable backend services.

**Quick Profile Summary:**
• **Position / Role:** {{position}}
• **Total Experience:** {{experience}}
• **Frontend:** Angular, TypeScript, JavaScript, RxJS, HTML5, CSS3, Tailwind CSS
• **Backend & Database:** Node.js, Express.js, MongoDB, Mongoose, REST APIs, JWT Auth
• **Tools & AI:** Git, GitHub, Postman, Figma, Cursor, ChatGPT

I am actively exploring full-time opportunities where I can leverage my MEAN stack skills to build robust enterprise applications.

Please find my resume attached for your consideration. I would welcome the opportunity to discuss how my skills align with your team.

**Thanks & Regards**
{{candidateName}}`,
  },

  "Full Stack Developer": {
    subject: DEFAULT_SUBJECT,
    body: `Dear Hiring Team,

I am writing to express my interest in the **{{position}}** opportunity at **{{companyName}}**.

Currently, I am working with **{{currentCompany}}**, where I have contributed to full-lifecycle web applications—architecting scalable frontend UIs, RESTful backend services, authentication, and database schemas.

**Quick Profile Summary:**
• **Position / Role:** {{position}}
• **Total Experience:** {{experience}}
• **Frontend:** React.js, Next.js, TypeScript, JavaScript, Redux Toolkit, Tailwind CSS
• **Backend & Database:** Node.js, Express.js, MongoDB, PostgreSQL, REST APIs, OAuth2 / JWT
• **Tools & Cloud:** Git, GitHub, Vercel, Docker, Postman, Cursor, ChatGPT

I am actively exploring full-time opportunities where I can contribute across both frontend and backend engineering.

Please find my resume attached for your consideration. I would welcome the opportunity to discuss how my skills align with your team.

**Thanks & Regards**
{{candidateName}}`,
  },
};

export function getRoleTemplate(
  role: string,
  savedByRole?: Record<string, RoleTemplate>,
  cachedByRole?: Record<string, RoleTemplate>
): RoleTemplate {
  return (
    cachedByRole?.[role] ||
    savedByRole?.[role] ||
    ROLE_TEMPLATES[role] ||
    ROLE_TEMPLATES["Frontend Developer"]
  );
}
