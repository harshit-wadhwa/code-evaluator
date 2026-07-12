import Link from 'next/link';

export default function HomePage() {
  return (
    <div>
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">AI Code Evaluator & PR Reviewer</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Combine deterministic static analysis with multi-agent AI review to get accurate,
          actionable code review reports for your JavaScript and TypeScript code.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-8">
        <Link href="/upload" className="block p-6 bg-white rounded-xl border border-gray-200 hover:border-brand-500 hover:shadow-md transition-all">
          <h2 className="text-xl font-semibold mb-2">Upload Review</h2>
          <p className="text-gray-600 text-sm">
            Paste code, upload a single file, or upload a project ZIP for automated review with dependency context.
          </p>
        </Link>

        <Link href="/github" className="block p-6 bg-white rounded-xl border border-gray-200 hover:border-brand-500 hover:shadow-md transition-all">
          <h2 className="text-xl font-semibold mb-2">GitHub PR Review</h2>
          <p className="text-gray-600 text-sm">
            Review GitHub pull requests by URL or repo + PR number. Supports public and private repos via OAuth.
          </p>
        </Link>
      </div>

      <div className="mt-12 bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4">How It Works</h2>
        <div className="grid sm:grid-cols-4 gap-4 text-center text-sm">
          <div className="p-4">
            <div className="w-10 h-10 bg-brand-50 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-2 font-bold">1</div>
            <p className="font-medium">Input Code</p>
            <p className="text-gray-500 mt-1">Paste, upload, or link a PR</p>
          </div>
          <div className="p-4">
            <div className="w-10 h-10 bg-brand-50 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-2 font-bold">2</div>
            <p className="font-medium">Static Analysis</p>
            <p className="text-gray-500 mt-1">ESLint, TypeScript, Semgrep</p>
          </div>
          <div className="p-4">
            <div className="w-10 h-10 bg-brand-50 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-2 font-bold">3</div>
            <p className="font-medium">AI Agents</p>
            <p className="text-gray-500 mt-1">Bug, Security, Quality</p>
          </div>
          <div className="p-4">
            <div className="w-10 h-10 bg-brand-50 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-2 font-bold">4</div>
            <p className="font-medium">Report</p>
            <p className="text-gray-500 mt-1">Scores, findings, fixes</p>
          </div>
        </div>
      </div>
    </div>
  );
}
