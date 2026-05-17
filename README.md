# DevOnboard AI

A premium AI-powered developer onboarding platform that analyzes GitHub repositories and generates comprehensive onboarding insights, architecture summaries, and developer guidance.

## Features

- 🚀 **Smart Documentation** - Auto-generate comprehensive onboarding docs from your codebase
- 📚 **Glossary Generation** - Automatically create a glossary of key terms and concepts
- 🏗️ **Architecture Overview** - Visualize repository architecture and dependencies
- ⚡ **Tech Stack Detection** - Instantly identify frameworks and tools used
- 🛡️ **Best Practices** - Get recommendations on coding standards
- 👥 **Team Collaboration** - Share onboarding guides with your team

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Custom components with shadcn/ui patterns
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **State Management**: Zustand

## Getting Started

### Prerequisites

- Node.js 20+ or 22+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/devonboard-ai.git
cd devonboard-ai
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
devonboard-ai/
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Landing page
│   └── globals.css        # Global styles
├── components/            # React components
│   └── ui/               # Reusable UI components
│       ├── button.tsx
│       ├── card.tsx
│       └── input.tsx
├── lib/                   # Utility functions
│   └── utils.ts          # Helper functions
└── public/               # Static assets
```

## Design Principles

- **Minimal** - Clean, uncluttered interface
- **Premium** - High-quality, polished design
- **Dark Mode First** - Optimized for dark theme
- **Responsive** - Works seamlessly on all devices
- **Accessible** - WCAG compliant components

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

### Code Style

- Use TypeScript for type safety
- Follow component-based architecture
- Keep components under 200 lines
- Use server components when possible
- Maintain consistent spacing and formatting

## Design Inspiration

The design is inspired by leading SaaS platforms:
- Vercel - Clean, minimal interface
- Linear - Premium feel and smooth animations
- Stripe - Professional documentation style
- Raycast - Command-driven UX
- Notion AI - Intelligent assistance

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Contact

For questions or feedback, please open an issue on GitHub.

---

Built with ❤️ by the DevOnboard AI team
