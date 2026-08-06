# Contributing Guide

Thank you for considering contributing to IntelliResolve AI! Your help is greatly appreciated.

## Code of Conduct

This project adheres to a code of conduct that promotes inclusivity, respect, and professionalism. Before contributing, please review [our Code of Conduct](CODE_OF_CONDUCT.md).

## How to Contribute

1. **Cloning the Repository
   ```bash
   git clone https://github.com/yourusername/intelliresolve.git
   cd IntelliResolve
   ```

2. **Setting Up Your Environment
   ```bash
   # Create and activate virtual environment
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Developing Features
   - Create a new feature branch: `git checkout -b feature/your-feature`
   - Implement your changes
   - Write tests for your code
   - Follow code style guidelines (Black, Prettier, MyPy, ESLint)

4. **Testing Changes
   ```bash
   # Run backend tests
   cd backend && pytest
   # Run frontend tests
   cd frontend && npm test
   ```

5. **Submitting a Pull Request
   - Push your branch to GitHub: `git push origin feature/your-feature`
   - Open a pull request with a clear description
   - Be prepared for code review and feedback

## Pull Request Guidelines

- Follow existing code formatting (Black for Python, Prettier for JS/TS)
- Write clear commit messages
- Include comprehensive tests for new features
- Document any breaking changes

## Code Style

- **Python**: Enforced by Black, MyPy, and Ruff
- **JavaScript/TypeScript**: Enforced by Prettier and ESLint
- **Documentation**: Written in Markdown, kept up-to-date

## License

By contributing, you agree to license your contributions under the MIT License. See [LICENSE](LICENSE) for details.

## Maintainers

- [Your Name](mailto:your.email@example.com)
- [Other Maintainers](mailto:maintainers@intelliresolve.ai)

## Issue Reporting

If you find a bug or want to request a feature:
1. Search existing issues [here](https://github.com/yourusername/intelliresolve/issues)
2. If not found, open a new issue with a clear title and description
3. Include reproduction steps if applicable

---