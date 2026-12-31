# Add a course

The site automatically discovers course directories in content/courses. No navigation or theme changes are needed when adding a course.

## Scaffold

At the repository root:

```bash
npm run course:new -- kubernetes "Kubernetes"
```

The command creates a **draft** course with course.json, lessons.json and a matching labs directory. Docker has already been scaffolded as a draft, so edit its existing files rather than running the command again.

## Course metadata

Edit content/courses/COURSE/course.json. Choose a unique lowercase id, display title, description, category, prerequisites, status, level definitions and optional source links. A published course must contain at least one lesson per declared level. Draft courses appear as planned in the catalog, but have no public lesson routes or downloadable files.

## Add lesson data

Create a lab README at labs/COURSE/sessions/01/README.md. Add a lesson record in lessons.json with these fields:

```json
{
  "id": "01",
  "level": "beginner",
  "title": "Your lesson title",
  "minutes": 60,
  "objectives": [
    "Compare the Git replica count with the live Deployment.",
    "Explain why a one-time apply does not correct later drift."
  ],
  "concepts": "Original explanatory content",
  "lab": "Practical task summary",
  "evidence": "What learners should observe and record",
  "labPath": "sessions/01",
  "questions": [
    {
      "question": "A self-check question",
      "options": ["Correct choice", "Distractor", "Distractor"],
      "answer": 0
    }
  ]
}
```

Answers are zero-based indexes. Use Markdown-friendly prose, meaningful options and appropriate lab safety instructions. The shared site supports a variable number of questions. Optional sharedPaths on the level or lesson list path prefixes within its lab directory.

### Format a hands-on lesson

- Write objectives as an array of short, measurable actions, one per line. The first also serves as the page description. Older lessons can still use a single string.
- Put prerequisites before the first action. Break the lab into steps in the order learners run them. After key commands, say what output or state to look for.
- Use the evidence section to verify the objectives with observable results. Give learners one question that asks them to explain what they observed before the existing knowledge check.

See [Carnegie Mellon's learning-objective guidance](https://www.cmu.edu/teaching/designteach/design/learningobjectives.html), [Diátaxis on tutorials](https://diataxis.fr/tutorials/), and [Google's guidance on procedures](https://developers.google.com/style/procedures).

Add content/courses/COURSE/setup.md if you need course-specific installation guidance. Course pages are generated from metadata and lab README files. Do not hand-edit docs/courses or generated registry JSON.

## Publish

When the lessons and labs are ready, set course status to published and run:

```bash
npm run docs:build
```

The generator validates metadata, creates scoped routes and navigation, stages downloadable lab files and compiles the website. Review the site, then commit content and lab changes. Only publish files intended for public use; do not store any real secrets in lab source.

See [publishing](/getting-started/publishing) for deployment.
