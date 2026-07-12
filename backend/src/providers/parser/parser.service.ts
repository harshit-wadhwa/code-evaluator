import { Project, SyntaxKind } from 'ts-morph';
import path from 'path';

export interface ParsedFile {
  path: string;
  imports: string[];
  exports: string[];
  symbols: string[];
}

export class ParserService {
  private project: Project;

  constructor() {
    this.project = new Project({
      useInMemoryFileSystem: true,
      compilerOptions: { allowJs: true, jsx: 2 },
    });
  }

  parseFile(filePath: string, content: string): ParsedFile {
    const ext = path.extname(filePath).toLowerCase();
    const isTs = ['.ts', '.tsx'].includes(ext);
    const sourceFile = isTs
      ? this.project.createSourceFile(filePath, content, { overwrite: true })
      : this.project.createSourceFile(filePath.replace(/\.jsx?$/, '.ts'), content, { overwrite: true });

    const imports: string[] = [];
    const exports: string[] = [];
    const symbols: string[] = [];

    sourceFile.getImportDeclarations().forEach((imp) => {
      const moduleSpecifier = imp.getModuleSpecifierValue();
      imports.push(moduleSpecifier);
    });

    sourceFile.getExportedDeclarations().forEach((decls, name) => {
      exports.push(name);
    });

    sourceFile.forEachChild((node) => {
      if (node.getKind() === SyntaxKind.FunctionDeclaration || node.getKind() === SyntaxKind.ClassDeclaration) {
        const name = (node as { getName?: () => string }).getName?.();
        if (name) symbols.push(name);
      }
    });

    return { path: filePath, imports, exports, symbols };
  }

  resolveImportPath(importPath: string, fromFile: string, projectFiles: Map<string, string>): string | null {
    if (importPath.startsWith('.')) {
      const dir = path.dirname(fromFile);
      const resolved = path.normalize(path.join(dir, importPath)).replace(/\\/g, '/');
      const extensions = ['', '.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.js'];
      for (const ext of extensions) {
        const candidate = resolved + ext;
        if (projectFiles.has(candidate)) return candidate;
      }
    }
    return null;
  }

  extractDependencies(
    primaryFiles: Array<{ path: string; content: string }>,
    allProjectFiles: Map<string, string>,
    maxDepth: number
  ): string[] {
    const visited = new Set<string>();
    const queue: Array<{ file: string; depth: number }> = primaryFiles.map((f) => ({ file: f.path, depth: 0 }));
    const related: string[] = [];

    while (queue.length > 0) {
      const { file, depth } = queue.shift()!;
      if (visited.has(file) || depth > maxDepth) continue;
      visited.add(file);

      const content = allProjectFiles.get(file);
      if (!content) continue;

      const parsed = this.parseFile(file, content);
      for (const imp of parsed.imports) {
        const resolved = this.resolveImportPath(imp, file, allProjectFiles);
        if (resolved && !visited.has(resolved) && !primaryFiles.some((p) => p.path === resolved)) {
          related.push(resolved);
          queue.push({ file: resolved, depth: depth + 1 });
        }
      }
    }

    return [...new Set(related)];
  }
}

export const parserService = new ParserService();
