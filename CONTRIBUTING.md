# Contributing to soroban-react-core

We welcome contributions from the community! This document provides guidelines and instructions for contributing.

## Code of Conduct

Please treat all contributors with respect and professionalism. We're building this for everyone.

## Getting Started

1. **Fork** the repository on GitHub
2. **Clone** your fork locally:
   ```bash
   git clone https://github.com/your-username/soroban-react-core.git
   cd soroban-react-core
   ```
3. **Add upstream** remote:
   ```bash
   git remote add upstream https://github.com/stellar/soroban-react-core.git
   ```
4. **Install** dependencies:
   ```bash
   bash scripts/setup.sh
   ```

## Development Workflow

### Create a Feature Branch

```bash
git checkout -b feature/my-amazing-feature
```

Use one of these prefixes:
- `feature/` - New functionality
- `bugfix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Test additions or improvements
- `chore/` - Build, CI, or dependency updates

### Make Your Changes

- Write clean, readable code
- Follow TypeScript best practices
- Use existing patterns in the codebase
- Add comments for complex logic
- No implicit `any` types

### Commit Messages

Write clear, descriptive commit messages:

```
feat: Add support for xBull wallet integration

- Implement xBull connection handler
- Add xBull to wallet type enum
- Update useWallet hook to support xBull
- Add tests for xBull integration

Closes #123
```

Format: `<type>: <subject>`

Types:
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Formatting (no functional changes)
- `refactor` - Code restructuring
- `test` - Tests
- `chore` - Build, CI, dependencies

### Testing

Add tests for all new features and bug fixes:

```bash
npm run test
```

Test files should be named `*.test.ts` or `*.spec.ts` and located alongside the source file.

Example:
```
src/hooks/useWallet.ts
src/hooks/useWallet.test.ts
```

### Type Checking

Ensure all TypeScript compiles without errors:

```bash
npm run type-check
```

### Linting

Follow the project's style guide:

```bash
npm run lint
```

Fix issues automatically:
```bash
npm run lint -- --fix
```

### Building

Build the library to ensure everything compiles:

```bash
npm run build
```

## Pull Request Process

1. **Update** your branch with latest upstream:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Push** to your fork:
   ```bash
   git push origin feature/my-amazing-feature
   ```

3. **Create** a Pull Request on GitHub with:
   - Clear title and description
   - Reference to related issues (#123)
   - List of changes made
   - Testing instructions if applicable

4. **Respond** to review comments and make updates

5. **Merge** when approved

## PR Description Template

```markdown
## Description
Brief description of what this PR does.

## Related Issues
Closes #123

## Changes
- Item 1
- Item 2
- Item 3

## Testing
How was this tested? Include steps to reproduce or test results.

## Screenshots
If applicable, add screenshots demonstrating the changes.

## Checklist
- [ ] Code follows style guidelines
- [ ] Type checking passes (`npm run type-check`)
- [ ] Tests pass (`npm run test`)
- [ ] Documentation updated
- [ ] No breaking changes
```

## Types of Contributions

### Bug Reports

Create an issue describing:
- What you expected to happen
- What actually happened
- Steps to reproduce
- Environment (OS, browser, Node version)
- Relevant error messages or logs

### Feature Requests

Describe:
- The use case or problem it solves
- Proposed solution
- Alternative approaches considered
- Impact on existing code

### Documentation

Improvements to:
- README files
- Code comments
- Inline documentation
- Examples in the demo app

### Code Improvements

- Refactoring
- Performance optimizations
- Test coverage increases
- Error handling improvements

## Code Style Guide

### TypeScript

```typescript
// ✓ Good: Explicit types
const user: User = { name: 'Alice' };
const getBalance = (address: string): Promise<number> => {
  // ...
};

// ✗ Bad: Implicit any
const user = { name: 'Alice' };
const getBalance = async (address) => {
  // ...
};
```

### Comments

```typescript
// Single line comments for brief explanations
/**
 * Multi-line comments for functions and complex logic
 * Describe what the function does, not how it does it
 */
function doSomething(param: string): void {
  // Avoid obvious comments
  // Instead: Explain the "why"
}
```

### React Components

```tsx
// ✓ Good: Explicit types and return type
interface Props {
  title: string;
  onClick: () => void;
}

export const Button: React.FC<Props> = ({ title, onClick }): JSX.Element => {
  return <button onClick={onClick}>{title}</button>;
};

// ✗ Bad: Implicit types
export const Button = ({ title, onClick }) => {
  return <button onClick={onClick}>{title}</button>;
};
```

### File Organization

```
src/
├── components/      # React components
├── hooks/          # Custom React hooks
├── contexts/       # React Context providers
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
└── index.ts        # Public API exports
```

## Semantic Versioning

We follow [Semantic Versioning](https://semver.org/):

- `MAJOR` - Breaking changes (0.1.0 → 1.0.0)
- `MINOR` - New features, backward compatible (1.0.0 → 1.1.0)
- `PATCH` - Bug fixes (1.0.1 → 1.0.2)

## Deployment

Maintainers handle releases. The process:

1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Create git tag: `git tag v1.0.0`
4. Publish to npm: `npm publish`

## Project Structure Standards

### New Packages

```
packages/new-package/
├── src/
│   ├── index.ts          # Main export
│   └── ...
├── package.json
├── tsconfig.json
└── README.md
```

### New Hooks

```typescript
/**
 * Brief description of what this hook does
 *
 * @param param1 Description
 * @returns Description
 *
 * @example
 * ```tsx
 * const result = useMyHook(value);
 * ```
 */
export const useMyHook = (param1: string): ReturnType => {
  // Implementation
};
```

## Questions?

- **GitHub Issues**: For bugs and features
- **Discussions**: For questions and ideas
- **Stellar Dev Chat**: For real-time conversation

## Resources

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React Documentation](https://react.dev)
- [Stellar Docs](https://developers.stellar.org)
- [Soroban Documentation](https://developers.stellar.org/soroban)

## License

By contributing, you agree that your contributions will be licensed under the Apache License 2.0.

---

Thank you for contributing to soroban-react-core! 🎉
