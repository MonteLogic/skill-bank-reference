import * as fs from 'fs';
import * as path from 'path';
import matter from 'gray-matter';

interface Project {
  title: string;
  description: string;
  url: string;
}

interface Skill {
  id: string;
  name: string;
  category: string;
  currentLevel: string;
  yearsOfExperience: number | string;
  yearsOfProfessionalExperience: number | string;
  employabilityScore: number;
  description: string;
  projects: Project[];
}

interface OutputData {
  version: string;
  lastUpdated: string;
  skills: Skill[];
  levels: any;
  scoring: any;
}

const SKILLS_DIR = path.join(__dirname, '..', 'skills');
const CONFIG_DIR = path.join(__dirname, '..', 'config');
const OUTPUT_DIR = path.join(__dirname, '..', 'output');

function parseProjects(content: string): Project[] {
  const projects: Project[] = [];
  const projectSection = content.match(/## Projects\n([\s\S]*?)(?=\n## |$)/);
  
  if (projectSection) {
    const projectLines = projectSection[1].trim().split('\n');
    let currentProject: Partial<Project> = {};
    
    for (const line of projectLines) {
      const projectMatch = line.match(/^- \*\*(.+?)\*\*:\s*(.+)/);
      if (projectMatch) {
        if (currentProject.title) {
          projects.push(currentProject as Project);
        }
        currentProject = {
          title: projectMatch[1],
          description: projectMatch[2],
          url: '#'
        };
      }
      const urlMatch = line.match(/^\s+- URL:\s*(.+)/);
      if (urlMatch && currentProject.title) {
        currentProject.url = urlMatch[1];
      }
    }
    
    if (currentProject.title) {
      projects.push(currentProject as Project);
    }
  }
  
  return projects;
}

function extractDescription(content: string): string {
  // Get content between frontmatter and ## Projects
  const descSection = content.match(/^#[^#].*?\n\n([\s\S]*?)(?=\n## |$)/m);
  return descSection ? descSection[1].trim() : '';
}

function generate(): void {
  console.log('Generating skills JSON...\n');
  
  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  
  // Load config files
  const levels = JSON.parse(
    fs.readFileSync(path.join(CONFIG_DIR, 'levels.json'), 'utf-8')
  );
  const scoring = JSON.parse(
    fs.readFileSync(path.join(CONFIG_DIR, 'scoring.json'), 'utf-8')
  );
  
  // Process skill files
  const skills: Skill[] = [];
  
  if (!fs.existsSync(SKILLS_DIR)) {
    console.log('No skills directory found. Creating empty output.');
  } else {
    const skillFiles = fs.readdirSync(SKILLS_DIR).filter(f => f.endsWith('.md'));
    
    for (const file of skillFiles) {
      const filePath = path.join(SKILLS_DIR, file);
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      const { data, content } = matter(fileContent);
      
      const skill: Skill = {
        id: data.id || file.replace('.md', ''),
        name: data.name || '',
        category: data.category || '',
        currentLevel: data.currentLevel || 'Script Kitty',
        yearsOfExperience: data.yearsOfExperience ?? 0,
        yearsOfProfessionalExperience: data.yearsOfProfessionalExperience ?? 0,
        employabilityScore: data.employabilityScore ?? 5,
        description: extractDescription(content) || data.description || '',
        projects: parseProjects(content)
      };
      
      skills.push(skill);
      console.log(`  ✓ Processed: ${skill.name}`);
    }
  }
  
  // Build output
  const output: OutputData = {
    version: '1.0.0',
    lastUpdated: new Date().toISOString().split('T')[0],
    skills,
    levels: levels.levels,
    scoring: scoring.scoring
  };
  
  // Write output file
  const outputPath = path.join(OUTPUT_DIR, 'skills.json');
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
  
  console.log(`\n✅ Generated ${outputPath}`);
  console.log(`   ${skills.length} skills processed`);
}

generate();
