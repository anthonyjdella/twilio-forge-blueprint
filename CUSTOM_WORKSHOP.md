# How to Make This a Custom Workshop Template

This app works as a template system! Here's how to customize it:

## Step 1: Edit Your Workshop Content

**Option A: Fork this repo (Easiest)**
1. Fork this repository on GitHub
2. Create a `RUNBOOK.md` file in the root (see the example we created)
3. Edit `app/src/config/github.ts` to point to your fork
4. Deploy to Vercel

**Option B: Use your own repo**
1. Create your own GitHub repository
2. Add a `RUNBOOK.md` file in the root with your workshop content
3. Edit `app/src/config/github.ts` to point to your repository

## Step 2: Configure GitHub Source

Edit `app/src/config/github.ts`:

```javascript
export const GITHUB_CONFIG = {
  owner: 'your-username',        // Your GitHub username
  repo: 'your-workshop-repo',    // Your workshop repository  
  path: 'RUNBOOK.md',           // Your workshop file
  branch: 'main',
  cacheDuration: 5 * 60 * 1000  // 5 minutes
};
```

**Currently using:** `kaustavdm/forge-messaging-reimagined` (working example)
git O
## That's It!

Your app will now:
- ✅ Load content from YOUR repository  
- ✅ Show YOUR workshop steps
- ✅ Work with the phone simulator
- ✅ Work with the code editor
- ✅ Deploy to Vercel

## Example Workshop Content Format

Your `RUNBOOK.md` should follow this simple format:

```markdown
# Your Workshop Title

## Step 1: First Step
Content for the first step...

```javascript
// Code that will appear in the editor
console.log('Hello workshop!');
```

## Step 2: Second Step  
Content for the second step...

```javascript
// More code
const message = 'This works!';
```
```

## Deploy to Vercel

1. Push your changes to GitHub
2. Connect your repository to Vercel
3. Deploy - it just works!

**That's it!** No complex configuration, no multiple files, just simple customization.