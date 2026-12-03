import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

interface DocSection {
  title: string;
  content: React.ReactNode;
}

interface AccordionProps {
  section: DocSection;
}

const Accordion: React.FC<AccordionProps> = ({ section }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.06] overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 bg-white dark:bg-white/[0.03] hover:bg-gray-50 dark:hover:bg-white/[0.05] text-left transition-colors"
      >
        <span className="text-[13px] font-semibold text-gray-900 dark:text-white">{section.title}</span>
        {open ? <ChevronUp size={14} className="text-gray-400 shrink-0" /> : <ChevronDown size={14} className="text-gray-400 shrink-0" />}
      </button>
      {open && (
        <div className="px-5 pb-5 pt-1 bg-white dark:bg-white/[0.02] text-[12px] text-gray-500 dark:text-white/40 leading-relaxed space-y-3">
          {section.content}
        </div>
      )}
    </div>
  );
};

const Code: React.FC<{ children: string }> = ({ children }) => (
  <code className="bg-gray-100 dark:bg-white/5 text-violet-600 dark:text-violet-300 px-1.5 py-0.5 rounded text-[11px] font-mono">
    {children}
  </code>
);

const Pre: React.FC<{ children: string }> = ({ children }) => (
  <pre className="bg-gray-50 dark:bg-black/30 rounded-xl p-3 text-[10px] text-gray-500 dark:text-white/30 overflow-x-auto font-mono whitespace-pre-wrap">
    {children}
  </pre>
);

const DOC_SECTIONS: DocSection[] = [
  {
    title: 'Getting started',
    content: (
      <>
        <p>UserMap runs entirely on your machine: a web app and a small local API server. No account or sign-in is needed.</p>
        <Pre>{`npm install
npm run dev:server   # local API server on http://localhost:5185
npm run dev          # web app on http://localhost:3000`}</Pre>
        <p>The map views work with the web app alone. Import, User Files, Connectors, Logs and saved chat sessions need the local server.</p>
      </>
    ),
  },
  {
    title: 'Where your data is stored',
    content: (
      <>
        <p>There are two separate stores, and they are not synchronised with each other:</p>
        <ul className="list-disc list-inside space-y-1 mt-2">
          <li><strong>The map</strong> (categories and facts shown in Data Studio and searched on the Context page) is kept in this browser's <Code>localStorage</Code>. It does not need the server, and it is not shared between browsers.</li>
          <li><strong>Imports, logs, connector settings and chat sessions</strong> are kept in a SQLite file written by the local server, by default <Code>~/.usermap/usermap.db</Code>. Set <Code>USERMAP_DATA_DIR</Code> to use another folder.</li>
        </ul>
        <p className="mt-2">Tokens, webhook URLs and API keys saved on the Connectors page are stored unencrypted in that SQLite file. An AI key entered in the chat setup dialog is stored unencrypted in this browser's localStorage.</p>
      </>
    ),
  },
  {
    title: 'Data Studio: mind map, tree, flow chart and list',
    content: (
      <>
        <p>Data Studio shows the same map in four views. Editing is done in the mind map; the other three are read-only.</p>
        <ul className="list-disc list-inside space-y-1 mt-2">
          <li><strong>Mind map</strong>: click the + on the root to add a category. Hover a node to add a child, edit or delete it. Scroll to zoom, drag to pan.</li>
          <li><strong>Tree</strong>: the hierarchy with expand and collapse.</li>
          <li><strong>Flow chart</strong>: parent-to-child graph with pan and zoom.</li>
          <li><strong>List</strong>: a searchable, sortable table of all nodes.</li>
        </ul>
        <p className="mt-2">The <strong>Context</strong> page searches the labels and values of the map by keyword, with filters for importance and category.</p>
      </>
    ),
  },
  {
    title: 'Importing documents and searching them',
    content: (
      <>
        <p>The Import button in Data Studio sends a file or pasted text to the local server. The server stores the text, indexes it for full-text search (SQLite FTS5) and runs a rule-based extractor that picks out sentences that look like decisions, preferences, milestones, problems or feelings. No language model is involved.</p>
        <ul className="list-disc list-inside space-y-1 mt-2">
          <li>Plain-text formats (<Code>.txt</Code> <Code>.md</Code> <Code>.csv</Code> <Code>.json</Code>) are read as they are.</li>
          <li>PDF, DOCX and XLSX are accepted, but their text is only extracted if you install the optional parsers in <Code>apps/server</Code> (<Code>pdf-parse</Code>, <Code>mammoth</Code>, <Code>xlsx</Code>). Without them a placeholder note is stored instead of the content.</li>
          <li>Imports are listed under <strong>User Files</strong> and each step is recorded in <strong>Logs</strong>.</li>
          <li>Imports do not appear in the map, and the Context page does not search them. To search imported text use the API, for example <Code>POST /api/context</Code> with a JSON body like <Code>{'{"query": "sqlite"}'}</Code>, or <Code>GET /api/prism/memories?q=sqlite</Code>. The Prism chat also looks up imported text when an AI engine is connected.</li>
        </ul>
      </>
    ),
  },
  {
    title: 'Connectors',
    content: (
      <>
        <p>Every connector is optional and uses credentials you supply yourself. In this version the Connectors page only stores settings:</p>
        <ul className="list-disc list-inside space-y-1 mt-2">
          <li><strong>Pull</strong> (Slack, Instagram, Facebook): saves a token and a sync interval. Nothing is fetched yet; "Request sync" only writes a log entry.</li>
          <li><strong>Push</strong> (n8n, Make, custom webhook): saves a webhook URL. No events are sent yet.</li>
          <li><strong>Custom APIs</strong>: saves endpoint definitions. They are not called.</li>
          <li><strong>AI Engines</strong>: saves a key or an Ollama URL in the database. The chat page does not read these; see the next section.</li>
        </ul>
      </>
    ),
  },
  {
    title: 'Prism chat and AI engines',
    content: (
      <>
        <p>The Prism Agent page is a chat that can look up your map and your imported documents. It is optional and needs a language model that you provide: a local Ollama server, or your own API key for one of the hosted providers offered in the setup dialog.</p>
        <ul className="list-disc list-inside space-y-1 mt-2">
          <li>Requests go straight from this browser to the provider you chose. With a hosted provider, your messages and the context snippets that are looked up leave your machine.</li>
          <li>Conversations are saved by the local server so that you can reopen them.</li>
          <li>Without an engine the rest of the app works as usual.</li>
        </ul>
      </>
    ),
  },
  {
    title: 'Logs',
    content: (
      <>
        <p>The Logs page lists events recorded by the local server. You can filter by type, actor, severity and date, and search the text.</p>
        <div className="space-y-1 mt-2">
          {[
            ['import.received', 'A file or text was received for import'],
            ['import.parsed', 'Text was extracted from the import'],
            ['prism.classify / prism.structure', 'Step markers written during an import'],
            ['db.write', 'The imported document was saved'],
            ['prism.extract', 'The rule-based extractor finished (new, duplicate and conflicting items)'],
            ['import.indexed', 'The import is available to full-text search'],
            ['error.import', 'An import failed'],
            ['connector.sync.triggered', 'A sync was requested on the Connectors page'],
            ['connector.disconnected', 'A connector was disconnected'],
            ['custom_api.created / custom_api.deleted', 'A custom API definition was added or removed'],
            ['chat.retrieve / chat.answer', 'The chat looked up context or produced an answer'],
          ].map(([type, desc]) => (
            <div key={type} className="flex gap-2">
              <Code>{type}</Code>
              <span>{desc}</span>
            </div>
          ))}
        </div>
        <p className="mt-2">Edits made in the mind map are not logged, because the map lives in the browser.</p>
      </>
    ),
  },
];

export const DocsPage: React.FC = () => {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <BookOpen size={18} className="text-blue-500" />
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Documentation</h1>
          <p className="text-[13px] text-gray-400 dark:text-white/30 mt-1">
            How UserMap works, where it stores data, and what is and is not implemented.
          </p>
        </div>
      </div>

      {/* Accordion sections */}
      <div className="space-y-3">
        {DOC_SECTIONS.map((section, i) => (
          <Accordion key={i} section={section} />
        ))}
      </div>
    </div>
  );
};
