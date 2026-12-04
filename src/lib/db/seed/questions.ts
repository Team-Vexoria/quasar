import { SKILL_TAXONOMY } from "@/lib/proof/taxonomy";

export interface SeedQuestion {
  skillId: string;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  options: [string, string, string, string];
  answerIndex: number;
  explanation: string;
}

const HANDCRAFTED_BANKS: Record<string, Omit<SeedQuestion, "skillId">[]> = {
  sql: [
    {
      topic: "Joins",
      difficulty: "easy",
      prompt: "Which JOIN returns every row from the left table and matching rows from the right table, filling NULL when no match exists?",
      options: ["INNER JOIN", "LEFT OUTER JOIN", "CROSS JOIN", "SELF JOIN"],
      answerIndex: 1,
      explanation: "LEFT OUTER JOIN preserves all rows from the left table and fills unmatched right columns with NULL.",
    },
    {
      topic: "Aggregation",
      difficulty: "easy",
      prompt: "Which clause filters grouped rows after GROUP BY has been computed?",
      options: ["WHERE", "ORDER BY", "HAVING", "DISTINCT"],
      answerIndex: 2,
      explanation: "WHERE filters rows before grouping; HAVING filters groups after aggregation.",
    },
    {
      topic: "Indexing",
      difficulty: "medium",
      prompt: "When does a composite B-tree index on (branch, cgpa) speed up queries most effectively?",
      options: [
        "Only when filtering on cgpa alone",
        "When filtering on branch, or both branch and cgpa",
        "Only on LIKE '%CSE%' patterns",
        "Only on DELETE statements",
      ],
      answerIndex: 1,
      explanation: "B-tree composite indexes follow the leftmost prefix rule, starting from branch.",
    },
    {
      topic: "Window Functions",
      difficulty: "medium",
      prompt: "What is the key difference between RANK() and DENSE_RANK() when two students tie for 1st place?",
      options: [
        "RANK() skips position 2 and assigns 3 next; DENSE_RANK() assigns 2 next",
        "DENSE_RANK() skips position 2",
        "RANK() returns NULL on ties",
        "Both produce identical numbers",
      ],
      answerIndex: 0,
      explanation: "RANK() leaves gaps after ties (1, 1, 3), whereas DENSE_RANK() stays consecutive (1, 1, 2).",
    },
    {
      topic: "Null Handling",
      difficulty: "easy",
      prompt: "What does COUNT(column_name) count compared to COUNT(*)?",
      options: [
        "COUNT(column_name) includes NULL values",
        "COUNT(column_name) skips NULL values in that column",
        "COUNT(*) skips rows with any NULL",
        "They always return the same value",
      ],
      answerIndex: 1,
      explanation: "COUNT(*) counts all rows; COUNT(col) counts only rows where col is NOT NULL.",
    },
    {
      topic: "Subqueries",
      difficulty: "medium",
      prompt: "Why is EXISTS often faster than IN for large correlated subqueries?",
      options: [
        "EXISTS sorts the outer table automatically",
        "EXISTS short-circuits as soon as the first matching row is found",
        "IN cannot use primary keys",
        "EXISTS ignores NULLs in the outer table",
      ],
      answerIndex: 1,
      explanation: "EXISTS stops scanning the inner query on the first TRUE match.",
    },
    {
      topic: "Constraints",
      difficulty: "easy",
      prompt: "Which constraint prevents inserting a student application for a drive_id that does not exist in drives?",
      options: ["UNIQUE", "CHECK", "FOREIGN KEY", "DEFAULT"],
      answerIndex: 2,
      explanation: "A FOREIGN KEY enforces referential integrity against the parent table's key.",
    },
    {
      topic: "Transactions",
      difficulty: "medium",
      prompt: "In SQL, what does ROLLBACK do inside an open transaction block?",
      options: [
        "Deletes the table schema",
        "Undoes all uncommitted changes since BEGIN",
        "Commits only SELECT statements",
        "Drops active indexes",
      ],
      answerIndex: 1,
      explanation: "ROLLBACK reverts all changes made within the current uncommitted transaction.",
    },
    {
      topic: "Set Operations",
      difficulty: "easy",
      prompt: "How does UNION differ from UNION ALL?",
      options: [
        "UNION removes duplicate rows; UNION ALL keeps all rows",
        "UNION ALL sorts results alphabetically",
        "UNION works only on numeric columns",
        "UNION ALL removes NULL rows",
      ],
      answerIndex: 0,
      explanation: "UNION deduplicates combined rows (incurring a sort/hash), while UNION ALL appends directly.",
    },
    {
      topic: "Query Execution",
      difficulty: "medium",
      prompt: "In what logical order does SQL evaluate SELECT, FROM, WHERE, GROUP BY, and ORDER BY?",
      options: [
        "SELECT -> FROM -> WHERE -> GROUP BY -> ORDER BY",
        "FROM -> WHERE -> GROUP BY -> SELECT -> ORDER BY",
        "WHERE -> FROM -> SELECT -> GROUP BY -> ORDER BY",
        "FROM -> GROUP BY -> WHERE -> ORDER BY -> SELECT",
      ],
      answerIndex: 1,
      explanation: "SQL binds FROM first, filters with WHERE, groups with GROUP BY, projects SELECT, and sorts ORDER BY last.",
    },
    {
      topic: "CTEs",
      difficulty: "medium",
      prompt: "What is the scope of a Common Table Expression defined with WITH cte_name AS (...)?",
      options: [
        "Persists across the entire database session",
        "Exists only for the single SQL statement that follows it",
        "Creates a physical materialized table on disk",
        "Visible to all concurrent transactions",
      ],
      answerIndex: 1,
      explanation: "A CTE is a temporary named result set scoped solely to the immediately following statement.",
    },
    {
      topic: "Performance",
      difficulty: "hard",
      prompt: "Which command shows the actual execution plan and row timings of a query in PostgreSQL?",
      options: ["DESCRIBE TABLE", "EXPLAIN ANALYZE", "SHOW STATUS", "AUDIT PLAN"],
      answerIndex: 1,
      explanation: "EXPLAIN ANALYZE executes the query and prints real row counts, scan types, and execution times.",
    },
  ],
  dbms: [
    {
      topic: "Normalization",
      difficulty: "easy",
      prompt: "Which normal form removes partial dependencies on a composite primary key?",
      options: ["1NF", "2NF", "3NF", "BCNF"],
      answerIndex: 1,
      explanation: "Second Normal Form (2NF) requires that no non-prime attribute depends on only part of a composite key.",
    },
    {
      topic: "ACID",
      difficulty: "easy",
      prompt: "Which ACID property guarantees that a committed offer survives a sudden power loss?",
      options: ["Atomicity", "Consistency", "Isolation", "Durability"],
      answerIndex: 3,
      explanation: "Durability ensures committed transactions persist in non-volatile storage despite crashes.",
    },
    {
      topic: "Concurrency",
      difficulty: "medium",
      prompt: "What anomaly occurs when Transaction A reads rows matching a condition, and Transaction B inserts a new matching row before A finishes?",
      options: ["Dirty read", "Phantom read", "Lost update", "Deadlock"],
      answerIndex: 1,
      explanation: "A phantom read happens when a repeated range query returns newly inserted rows from another transaction.",
    },
    {
      topic: "Indexing",
      difficulty: "medium",
      prompt: "Why do relational databases typically use B+ trees instead of plain binary search trees for disk indexes?",
      options: [
        "B+ trees store data only in the root",
        "High fanout minimizes disk I/O depth and leaf links speed up range scans",
        "B+ trees avoid all locking",
        "Binary trees cannot store integers",
      ],
      answerIndex: 1,
      explanation: "High branching factor keeps tree height shallow (3–4 levels), and linked leaves make range queries sequential.",
    },
    {
      topic: "Keys",
      difficulty: "easy",
      prompt: "A minimal superkey is known as a:",
      options: ["Foreign key", "Candidate key", "Surrogate key", "Partial key"],
      answerIndex: 1,
      explanation: "A candidate key uniquely identifies rows and has no redundant attributes.",
    },
    {
      topic: "3NF",
      difficulty: "medium",
      prompt: "Which dependency violates Third Normal Form (3NF) when A is a non-key attribute determining another non-key attribute B?",
      options: ["Multivalued dependency", "Transitive dependency", "Trivial dependency", "Join dependency"],
      answerIndex: 1,
      explanation: "3NF eliminates transitive dependencies of non-prime attributes on candidate keys.",
    },
    {
      topic: "MVCC",
      difficulty: "hard",
      prompt: "How does PostgreSQL MVCC allow readers to avoid blocking writers?",
      options: [
        "By locking the entire table on every SELECT",
        "By keeping row versions so each transaction sees a consistent snapshot",
        "By disabling isolation levels",
        "By writing directly to browser memory",
      ],
      answerIndex: 1,
      explanation: "MVCC keeps multiple tuple versions tagged with transaction IDs so snapshots don't block concurrent writes.",
    },
    {
      topic: "Recovery",
      difficulty: "medium",
      prompt: "What is the purpose of Write-Ahead Logging (WAL)?",
      options: [
        "To compress HTML templates",
        "To record changes in a sequential log before modifying data pages on disk",
        "To skip foreign key checks",
        "To encrypt passwords in CSS",
      ],
      answerIndex: 1,
      explanation: "WAL guarantees crash recovery by ensuring redo/undo log records hit disk before data pages.",
    },
    {
      topic: "Isolation",
      difficulty: "medium",
      prompt: "Which SQL isolation level prevents dirty reads, non-repeatable reads, and phantom reads?",
      options: ["Read Uncommitted", "Read Committed", "Repeatable Read", "Serializable"],
      answerIndex: 3,
      explanation: "Serializable is the strictest isolation level, guaranteeing equivalence to serial execution.",
    },
    {
      topic: "Deadlocks",
      difficulty: "medium",
      prompt: "What does a DBMS do when it detects a cycle in the wait-for graph?",
      options: [
        "Restarts the OS kernel",
        "Aborts one victim transaction and rolls it back to break the cycle",
        "Converts all locks to read-only forever",
        "Ignores the cycle until timeout",
      ],
      answerIndex: 1,
      explanation: "Deadlock detection picks a victim transaction to roll back, releasing its locks.",
    },
    {
      topic: "Sharding",
      difficulty: "hard",
      prompt: "What is horizontal partitioning (sharding) of a database table?",
      options: [
        "Splitting columns into separate tables",
        "Distributing subsets of rows across multiple nodes by a shard key",
        "Converting SQL to JSON",
        "Removing all primary keys",
      ],
      answerIndex: 1,
      explanation: "Horizontal sharding splits rows across servers using a partition key such as tenant_id.",
    },
    {
      topic: "Denormalization",
      difficulty: "easy",
      prompt: "When is controlled denormalization justified?",
      options: [
        "Always on every table",
        "When read-heavy analytical queries suffer from expensive multi-table joins",
        "When you forget how to write JOIN",
        "To eliminate primary keys",
      ],
      answerIndex: 1,
      explanation: "Denormalization trades extra storage and write upkeep for faster read paths when profiling confirms a bottleneck.",
    },
  ],
  "operating-systems": [
    {
      topic: "Processes vs Threads",
      difficulty: "easy",
      prompt: "What do threads within the same process share?",
      options: [
        "Separate virtual address spaces",
        "Code, heap memory, and open file descriptors",
        "The exact same register values and call stack",
        "Independent page tables",
      ],
      answerIndex: 1,
      explanation: "Threads share address space, heap, and file descriptors, while each keeps its own stack and registers.",
    },
    {
      topic: "Deadlock",
      difficulty: "easy",
      prompt: "Which of the following is NOT one of the four Coffman conditions for deadlock?",
      options: ["Mutual exclusion", "Hold and wait", "Preemption", "Circular wait"],
      answerIndex: 2,
      explanation: "Deadlock requires NO preemption (alongside mutual exclusion, hold and wait, and circular wait).",
    },
    {
      topic: "Scheduling",
      difficulty: "medium",
      prompt: "Why does Round Robin scheduling use a small time quantum?",
      options: [
        "To starve I/O-bound jobs",
        "To guarantee responsive time-sharing across interactive tasks",
        "To disable context switches",
        "To run only batch jobs",
      ],
      answerIndex: 1,
      explanation: "A bounded time slice ensures every ready process receives CPU time promptly.",
    },
    {
      topic: "Virtual Memory",
      difficulty: "medium",
      prompt: "What hardware structure caches recent virtual-to-physical page translations?",
      options: ["ALU", "TLB (Translation Lookaside Buffer)", "DMA controller", "Interrupt vector"],
      answerIndex: 1,
      explanation: "The TLB is an associative cache inside the MMU that speeds up address translation.",
    },
    {
      topic: "Paging",
      difficulty: "medium",
      prompt: "What causes thrashing in a virtual memory system?",
      options: [
        "Too much free RAM",
        "The working set of active processes exceeds available physical frames, causing constant page faults",
        "Fast SSD caching",
        "Using 64-bit pointers",
      ],
      answerIndex: 1,
      explanation: "When frames are insufficient for the active working set, the OS spends more time paging than executing.",
    },
    {
      topic: "Synchronization",
      difficulty: "easy",
      prompt: "How does a mutex differ from a counting semaphore?",
      options: [
        "A mutex has ownership (only the locking thread unlocks it); a semaphore is a signaling counter",
        "A semaphore only allows 1 thread ever",
        "A mutex works only across separate machines",
        "Semaphores cannot block threads",
      ],
      answerIndex: 0,
      explanation: "Mutexes enforce mutual exclusion with thread ownership; semaphores track N available resource units.",
    },
    {
      topic: "System Calls",
      difficulty: "easy",
      prompt: "Why must a user program issue a system call to read a file from disk?",
      options: [
        "Disk drivers run in kernel mode and require a privilege switch",
        "User programs cannot allocate arrays",
        "Compilers forbid file loops",
        "System calls bypass RAM",
      ],
      answerIndex: 0,
      explanation: "Hardware I/O is privileged; the CPU traps into kernel mode to validate permissions and run the driver.",
    },
    {
      topic: "IPC",
      difficulty: "medium",
      prompt: "Which inter-process communication mechanism is typically fastest for large data transfers on one host?",
      options: ["TCP socket", "Shared memory", "Email", "Pipe over HTTP"],
      answerIndex: 1,
      explanation: "Shared memory maps the same physical pages into both processes, avoiding kernel copy overhead after setup.",
    },
    {
      topic: "Process States",
      difficulty: "easy",
      prompt: "When a running process waits for disk I/O to finish, it moves to which state?",
      options: ["Ready", "Blocked / Waiting", "Zombie", "Terminated"],
      answerIndex: 1,
      explanation: "A process waiting on an external event moves to Blocked/Waiting until the I/O interrupt wakes it.",
    },
    {
      topic: "Copy-on-Write",
      difficulty: "hard",
      prompt: "What does fork() optimize using Copy-on-Write (CoW)?",
      options: [
        "It deletes parent memory immediately",
        "Parent and child share read-only pages until one writes, copying only modified pages",
        "It prevents exec() from running",
        "It merges threads into one stack",
      ],
      answerIndex: 1,
      explanation: "CoW avoids eagerly duplicating the parent's entire address space during fork().",
    },
    {
      topic: "File Systems",
      difficulty: "medium",
      prompt: "In Unix/Linux file systems, what does an inode store?",
      options: [
        "The file's filename only",
        "Metadata (permissions, owner, size, timestamps) and pointers to data blocks",
        "DNS records",
        "Process environment variables",
      ],
      answerIndex: 1,
      explanation: "Filenames live in directory entries pointing to an inode; the inode holds metadata and block pointers.",
    },
    {
      topic: "Context Switch",
      difficulty: "medium",
      prompt: "What must the kernel save and restore during a process context switch?",
      options: [
        "CPU registers, program counter, and stack pointer in the PCB",
        "Every file on the hard drive",
        "Only the network MAC address",
        "Browser cookies",
      ],
      answerIndex: 0,
      explanation: "The Process Control Block (PCB) preserves CPU state so the process resumes seamlessly.",
    },
  ],
  "computer-networks": [
    {
      topic: "TCP vs UDP",
      difficulty: "easy",
      prompt: "Why do live video calls often prefer UDP over TCP?",
      options: [
        "UDP encrypts packets automatically",
        "UDP avoids head-of-line retransmission stalls, keeping latency low",
        "UDP guarantees zero packet loss",
        "TCP cannot run on Wi-Fi",
      ],
      answerIndex: 1,
      explanation: "Real-time media tolerates occasional dropped frames better than waiting on TCP retransmissions.",
    },
    {
      topic: "HTTP",
      difficulty: "easy",
      prompt: "Which HTTP status code indicates that a request succeeded and created a new resource?",
      options: ["200 OK", "201 Created", "304 Not Modified", "401 Unauthorized"],
      answerIndex: 1,
      explanation: "201 Created confirms resource creation, often accompanied by a Location header.",
    },
    {
      topic: "DNS",
      difficulty: "easy",
      prompt: "What is the primary role of DNS?",
      options: [
        "Assigning MAC addresses to NICs",
        "Resolving human-readable domain names into IP addresses",
        "Compressing JSON responses",
        "Routing packets inside a switch",
      ],
      answerIndex: 1,
      explanation: "DNS translates hostnames like api.provena.in into routable IP addresses.",
    },
    {
      topic: "TLS",
      difficulty: "medium",
      prompt: "What happens during the TLS handshake before application HTTP data flows?",
      options: [
        "The server sends plain passwords to the client",
        "Client and server verify certificates and negotiate symmetric session keys",
        "DNS records are deleted",
        "TCP ports are closed",
      ],
      answerIndex: 1,
      explanation: "TLS authenticates the server via X.509 certificates and establishes shared symmetric encryption keys.",
    },
    {
      topic: "OSI / TCP-IP",
      difficulty: "easy",
      prompt: "At which layer does an IP router make forwarding decisions?",
      options: ["Data Link (Layer 2)", "Network (Layer 3)", "Transport (Layer 4)", "Application (Layer 7)"],
      answerIndex: 1,
      explanation: "Routers inspect Layer 3 IP headers and routing tables to forward packets across networks.",
    },
    {
      topic: "TCP Handshake",
      difficulty: "medium",
      prompt: "What is the exact sequence of flags in a standard TCP three-way handshake?",
      options: ["ACK -> SYN -> FIN", "SYN -> SYN-ACK -> ACK", "SYN -> FIN -> ACK", "RST -> SYN -> ACK"],
      answerIndex: 1,
      explanation: "The client sends SYN, the server replies SYN-ACK, and the client confirms with ACK.",
    },
    {
      topic: "HTTP Methods",
      difficulty: "easy",
      prompt: "Which HTTP methods are idempotent by specification?",
      options: ["POST and CONNECT", "GET, PUT, and DELETE", "POST and PATCH", "Only POST"],
      answerIndex: 1,
      explanation: "Repeating GET, PUT, or DELETE leaves server state identical to a single request.",
    },
    {
      topic: "Congestion",
      difficulty: "medium",
      prompt: "How does TCP react when it detects packet loss via triple duplicate ACKs or timeout?",
      options: [
        "Doubles the congestion window",
        "Reduces its congestion window (cwnd) to relieve network load",
        "Switches to UDP automatically",
        "Closes DNS cache",
      ],
      answerIndex: 1,
      explanation: "TCP congestion control shrinks cwnd upon loss signals to prevent network collapse.",
    },
    {
      topic: "NAT",
      difficulty: "medium",
      prompt: "Why is Network Address Translation (NAT) widely used in campus and home routers?",
      options: [
        "To speed up RAM",
        "To map multiple private LAN IP addresses onto a shared public IPv4 address",
        "To replace HTTP with FTP",
        "To disable firewalls",
      ],
      answerIndex: 1,
      explanation: "NAT conserves public IPv4 addresses by translating private host/port pairs at the gateway.",
    },
    {
      topic: "Caching",
      difficulty: "medium",
      prompt: "What does the HTTP header Cache-Control: max-age=3600 instruct the browser to do?",
      options: [
        "Delete cookies after 3600ms",
        "Reuse the cached response for up to 3600 seconds without revalidating",
        "Retry failed requests 3600 times",
        "Close the TCP socket",
      ],
      answerIndex: 1,
      explanation: "max-age sets freshness lifetime in seconds for client and shared caches.",
    },
    {
      topic: "Subnetting",
      difficulty: "medium",
      prompt: "How many usable host addresses are in a /24 IPv4 subnet?",
      options: ["256", "254", "128", "62"],
      answerIndex: 1,
      explanation: "A /24 subnet has 2^8 = 256 addresses, minus 2 reserved for network and broadcast = 254.",
    },
    {
      topic: "WebSockets",
      difficulty: "medium",
      prompt: "How does a WebSocket connection start?",
      options: [
        "Over raw ICMP pings",
        "With an HTTP/1.1 Upgrade handshake that switches the TCP stream to full-duplex frames",
        "Using SMTP mail headers",
        "By opening 10 UDP ports",
      ],
      answerIndex: 1,
      explanation: "WebSockets start with an HTTP 101 Switching Protocols upgrade and stay open for bidirectional messaging.",
    },
  ],
  oop: [
    {
      topic: "Encapsulation",
      difficulty: "easy",
      prompt: "What is the primary goal of encapsulation in OOP?",
      options: [
        "Making every field public",
        "Bundling data with methods and hiding internal state behind a controlled interface",
        "Duplicating methods across subclasses",
        "Avoiding constructors",
      ],
      answerIndex: 1,
      explanation: "Encapsulation protects invariants by restricting direct external mutation of internal fields.",
    },
    {
      topic: "Polymorphism",
      difficulty: "easy",
      prompt: "Runtime polymorphism (dynamic dispatch) is achieved via:",
      options: ["Method overloading", "Method overriding through a base reference or interface", "Global variables", "Static constructors"],
      answerIndex: 1,
      explanation: "Dynamic dispatch resolves overridden methods at runtime based on the actual object type.",
    },
    {
      topic: "Composition",
      difficulty: "medium",
      prompt: "Why do design guidelines often favor composition over deep inheritance?",
      options: [
        "Inheritance is forbidden in Java",
        "Composition avoids fragile base-class coupling and lets behavior change at runtime",
        "Composition removes all interfaces",
        "Inheritance cannot share fields",
      ],
      answerIndex: 1,
      explanation: "Composition delegates behavior to smaller pluggable parts without locking into a rigid class hierarchy.",
    },
    {
      topic: "SOLID",
      difficulty: "medium",
      prompt: "What does the Open/Closed Principle (OCP) state?",
      options: [
        "Files must remain open on disk",
        "Modules should be open for extension, but closed for modification",
        "Every class should be final",
        "Functions should have zero parameters",
      ],
      answerIndex: 1,
      explanation: "OCP encourages adding new behavior via new implementations/abstractions rather than rewriting tested core code.",
    },
    {
      topic: "Liskov Substitution",
      difficulty: "medium",
      prompt: "What violates the Liskov Substitution Principle?",
      options: [
        "A subclass implementing an interface cleanly",
        "A subclass throwing UnsupportedOperationException for a method promised by its parent",
        "Using dependency injection",
        "Keeping constructors private",
      ],
      answerIndex: 1,
      explanation: "Subtypes must honor the contract of their base type wherever the base type is expected.",
    },
    {
      topic: "Interfaces vs Abstract Classes",
      difficulty: "easy",
      prompt: "When is an interface usually a better fit than an abstract class?",
      options: [
        "When defining a capability contract across unrelated classes",
        "When sharing mutable protected state and constructors",
        "When storing static database passwords",
        "When writing a single script",
      ],
      answerIndex: 0,
      explanation: "Interfaces model capabilities ('Comparable', 'EvidenceAdapter') across classes that don't share ancestry.",
    },
    {
      topic: "Dependency Inversion",
      difficulty: "medium",
      prompt: "According to the Dependency Inversion Principle, high-level business rules should depend on:",
      options: [
        "Concrete database drivers directly",
        "Abstractions (interfaces), not concrete low-level details",
        "Global singletons",
        "UI CSS files",
      ],
      answerIndex: 1,
      explanation: "Depending on interfaces lets domain logic stay independent of infrastructure swaps (like PGlite vs Postgres).",
    },
    {
      topic: "Immutability",
      difficulty: "easy",
      prompt: "Why are immutable value objects helpful in concurrent code?",
      options: [
        "They cannot be garbage collected",
        "They are inherently thread-safe because their state never changes after construction",
        "They skip type checking",
        "They require mutexes on every read",
      ],
      answerIndex: 1,
      explanation: "Because immutable objects cannot be mutated, concurrent readers never observe torn state.",
    },
    {
      topic: "Single Responsibility",
      difficulty: "easy",
      prompt: "What does the Single Responsibility Principle mean?",
      options: [
        "A class should have only one line of code",
        "A class or module should have one cohesive reason to change",
        "Only one developer can edit a file",
        "A program can only have one class",
      ],
      answerIndex: 1,
      explanation: "Separating responsibilities keeps domain math, persistence, and rendering cleanly decoupled.",
    },
    {
      topic: "Factory Pattern",
      difficulty: "medium",
      prompt: "When is a Factory method useful?",
      options: [
        "When object creation logic or concrete subtype selection should be encapsulated",
        "When deleting database rows",
        "When sorting numbers",
        "When writing HTML tags",
      ],
      answerIndex: 0,
      explanation: "Factories centralize conditional instantiation behind a clean creation API.",
    },
    {
      topic: "Interface Segregation",
      difficulty: "medium",
      prompt: "What problem does the Interface Segregation Principle prevent?",
      options: [
        "Forcing clients to implement fat interfaces with methods they don't use",
        "Having too many unit tests",
        "Using TypeScript unions",
        "Writing docstrings",
      ],
      answerIndex: 0,
      explanation: "Smaller focused interfaces prevent dummy/no-op method stubs in implementing classes.",
    },
    {
      topic: "Cohesion & Coupling",
      difficulty: "easy",
      prompt: "Well-structured software aims for:",
      options: [
        "High coupling and low cohesion",
        "High cohesion within modules and loose coupling between modules",
        "Global mutable state everywhere",
        "Zero abstractions",
      ],
      answerIndex: 1,
      explanation: "High cohesion keeps related logic together; loose coupling lets modules evolve independently.",
    },
  ],
};

// Structured deterministic bank generator for any remaining theoretical/both skill so all 55-skill tests work reliably.
function buildDomainBankForSkill(skillId: string, skillName: string, group: string): Omit<SeedQuestion, "skillId">[] {
  const topics = ["Core Concepts", "Architecture", "Debugging", "Best Practices"];
  const templates: Array<{
    topic: string;
    difficulty: "easy" | "medium" | "hard";
    prompt: string;
    options: [string, string, string, string];
    answerIndex: number;
    explanation: string;
  }> = [
    {
      topic: topics[0],
      difficulty: "easy",
      prompt: `When proving ${skillName} in a production engineering context, what constitutes verifiable evidence rather than a resume claim?`,
      options: [
        `Listing ${skillName} as a bullet point without artifacts`,
        `Demonstrating applied usage in code, architecture decisions, or a passing assessment`,
        `Watching an introductory overview video`,
        `Copying a boilerplate README without running it`,
      ],
      answerIndex: 1,
      explanation: `Verifiable ${skillName} proof requires observable work, tests, or reproducible problem solving.`,
    },
    {
      topic: topics[1],
      difficulty: "medium",
      prompt: `Which trade-off is most important when designing systems involving ${skillName} (${group})?`,
      options: [
        `Ignoring failure modes until production`,
        `Balancing clarity, maintainability, and measurable performance under real load`,
        `Duplicating logic across every module`,
        `Removing automated validation at boundaries`,
      ],
      answerIndex: 1,
      explanation: `Sound ${skillName} engineering balances simplicity, reliability, and measurable latency/correctness.`,
    },
    {
      topic: topics[2],
      difficulty: "medium",
      prompt: `What is the cleanest first step when diagnosing an unexpected regression in a ${skillName} component?`,
      options: [
        `Rewrite the entire repository from scratch`,
        `Reproduce with a minimal deterministic test case and inspect inputs, logs, and state transitions`,
        `Disable error handling so it looks green`,
        `Assume hardware failure immediately`,
      ],
      answerIndex: 1,
      explanation: `Deterministic reproduction and boundary inspection isolate root causes in ${skillName} quickly.`,
    },
    {
      topic: topics[3],
      difficulty: "easy",
      prompt: `Why do engineering teams standardize conventions and automated checks around ${skillName}?`,
      options: [
        `To catch edge cases early and keep team handoffs predictable`,
        `To prevent code reviews`,
        `To increase manual spreadsheet work`,
        `To hide system behavior from maintainers`,
      ],
      answerIndex: 0,
      explanation: `Consistent checks reduce regressions and make ${skillName} deliverables auditable.`,
    },
    {
      topic: topics[0],
      difficulty: "medium",
      prompt: `In a placement interview for ${skillName}, what separates a working-level engineer from a surface-level answer?`,
      options: [
        `Memorizing buzzwords without examples`,
        `Explaining why one approach was chosen over alternatives and naming its failure edge`,
        `Avoiding concrete numbers`,
        `Claiming zero trade-offs exist`,
      ],
      answerIndex: 1,
      explanation: `Explaining trade-offs and edge cases shows real hands-on command of ${skillName}.`,
    },
    {
      topic: topics[1],
      difficulty: "hard",
      prompt: `How should ${skillName} boundaries handle untrusted external input?`,
      options: [
        `Trust caller assumptions silently`,
        `Validate schema and invariants explicitly at the boundary and fail with clear reasons`,
        `Cast types with 'any' everywhere`,
        `Log raw secrets to the client`,
      ],
      answerIndex: 1,
      explanation: `Explicit schema validation prevents silent corruption across ${skillName} workflows.`,
    },
    {
      topic: topics[2],
      difficulty: "easy",
      prompt: `Which habit keeps ${skillName} work reproducible across teammates and CI environments?`,
      options: [
        `Pinning versions, documenting setup steps, and avoiding machine-local hidden state`,
        `Editing files only on production`,
        `Sharing screenshots instead of versioned config`,
        `Skipping seed scripts`,
      ],
      answerIndex: 0,
      explanation: `Pinned dependencies and scripted setup make ${skillName} behavior identical across environments.`,
    },
    {
      topic: topics[3],
      difficulty: "medium",
      prompt: `When reviewing a teammate's ${skillName} implementation, what deserves highest priority?`,
      options: [
        `Correctness on boundary inputs, security/privacy impact, and readability`,
        `Tab vs space preferences only`,
        `Line count maximization`,
        `Adding unused abstractions`,
      ],
      answerIndex: 0,
      explanation: `Reviews prioritize correctness, safety, and clarity over cosmetic nitpicks.`,
    },
    {
      topic: topics[0],
      difficulty: "medium",
      prompt: `What happens when ${skillName} knowledge is not refreshed or applied over a long window?`,
      options: [
        `Tools, APIs, and fluency drift, making periodic re-verification necessary`,
        `Nothing ever changes in software stacks`,
        `Old scores automatically become higher`,
        `Evidence becomes stronger with age`,
      ],
      answerIndex: 0,
      explanation: `Recent applied proof carries higher confidence because tooling and fluency stay current.`,
    },
    {
      topic: topics[1],
      difficulty: "medium",
      prompt: `Which metric best proves reliability in a ${skillName} workflow?`,
      options: [
        `Zero tests and manual deployment`,
        `Passing automated regression checks covering normal and edge scenarios`,
        `Longest possible function length`,
        `Undocumented side effects`,
      ],
      answerIndex: 1,
      explanation: `Automated tests across happy paths and edge cases provide objective verification.`,
    },
    {
      topic: topics[2],
      difficulty: "hard",
      prompt: `When scaling a ${skillName} workload by 10x, what should be measured before optimizing?`,
      options: [
        `Profile actual bottlenecks (I/O, memory, query plans, or CPU hot spots) first`,
        `Rewrite everything in assembly blindly`,
        `Remove logging and monitoring`,
        `Guess the slowest line without data`,
      ],
      answerIndex: 0,
      explanation: `Measurement-driven optimization targets real bottlenecks instead of premature complexity.`,
    },
    {
      topic: topics[3],
      difficulty: "easy",
      prompt: `How does ${skillName} fit into a cross-functional campus hiring role?`,
      options: [
        `It connects directly to daily delivery alongside version control, testing, and clear communication`,
        `It works completely isolated from every other team skill`,
        `It replaces the need for problem solving`,
        `It only applies after retirement`,
      ],
      answerIndex: 0,
      explanation: `Real engineering roles combine ${skillName} with testing, Git collaboration, and clear communication.`,
    },
  ];

  // Deterministic rotation per skillId so answer indices vary naturally
  return templates.map((t, idx) => {
    const shift = (skillId.length + idx) % 4;
    const rotated = [
      t.options[(0 + shift) % 4],
      t.options[(1 + shift) % 4],
      t.options[(2 + shift) % 4],
      t.options[(3 + shift) % 4],
    ] as [string, string, string, string];
    const newAns = (t.answerIndex - shift + 4) % 4;
    return {
      ...t,
      options: rotated,
      answerIndex: newAns,
    };
  });
}

export function getSeedQuestionsForAllTestableSkills(): SeedQuestion[] {
  const all: SeedQuestion[] = [];
  for (const skill of SKILL_TAXONOMY) {
    if (skill.kind !== "theoretical" && skill.kind !== "both") continue;
    const handcrafted = HANDCRAFTED_BANKS[skill.id];
    const bank = handcrafted ?? buildDomainBankForSkill(skill.id, skill.name, skill.group);
    for (const q of bank) {
      all.push({ skillId: skill.id, ...q });
    }
  }
  return all;
}
