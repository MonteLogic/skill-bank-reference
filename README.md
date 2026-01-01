# Skill Bank Reference

A repository for defining and maintaining skill definitions that output to a JSON gist for use in portfolio/blog skill trees.

## Purpose

This repo serves as the source of truth for:
- Skill definitions and metadata
- Employability score criteria
- Skill level progression definitions
- Project/work references for each skill

## Structure

```
skill-bank-reference/
├── skills/           # Individual skill definition files
│   ├── react.md
│   ├── typescript.md
│   └── ...
├── config/           # Configuration and criteria definitions
│   ├── levels.json   # Skill level definitions
│   └── scoring.json  # Employability scoring criteria
├── output/           # Generated JSON files
│   └── skills.json   # Combined output for gist
└── scripts/          # Build scripts
    └── generate.ts   # Generates JSON from markdown files
```

## Usage

1. Add/edit skill files in `skills/` directory
2. Run `npm run generate` to build the JSON output
3. Copy `output/skills.json` to your gist

## Skill File Format

Each skill is defined in a markdown file with YAML frontmatter:

```markdown
---
id: react
name: React
category: Frontend
currentLevel: Senior
yearsOfExperience: 5
yearsOfProfessionalExperience: 4
employabilityScore: 9
---

# React

Description of your experience with React...

## Projects

- **Project Name**: Description of project
```

## License

MIT
