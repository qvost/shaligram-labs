const stages = [
  {
    title: "Find a data source",
    text: "Reify checks site profiles, API descriptions and embedded data. It can also observe network requests in Chromium.",
    code: "profile → hydration → network\nREST / GraphQL / gRPC-Web / WS",
  },
  {
    title: "Find the structure",
    text: "Infer Draft 2020-12 schemas from observed payloads. Synthesize observed OpenAPI 3.x and Swagger 2.0 documents, and deduplicate GraphQL queries and mutations.",
    code: "/stories/420 → /stories/{id}\n{ id: integer, title: string }",
  },
  {
    title: "Compose the task",
    text: "Detect response values reused in later REST requests. Automatically synthesize workflow_* tools that bind fields across a bounded sequential ExecutionSpec chain.",
    code: "search → $.items[0].id → read\none tool / sequential execution",
  },
  {
    title: "Mount and maintain",
    text: "Serve MCP with pooled transport and tenant isolation. Passive 404 and drift recovery attempts live discovery. Document tools delimit untrusted upstream text.",
    code: "POST /mcp → typed result\nreify watch → detect drift → heal",
  },
];

export function CompilationPipeline() {
  return (
    <section
      className="compilation-pipeline system-section"

      aria-labelledby="pipeline-title"
    >
      <div className="page-width section-heading">
        <h2 id="pipeline-title">How Reify compiles tools</h2>
      </div>
      <ol className="pipeline-track page-width">
        {stages.map((stage) => (
          <li key={stage.title} className="pipeline-card">
            <h3>{stage.title}</h3>
            <pre>{stage.code}</pre>
            <p>{stage.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
