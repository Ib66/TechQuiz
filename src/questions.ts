
export type QuizQuestion = {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
};

export const quizData: Record<string, QuizQuestion[]> = {
  Easy: [
    {
      question: "What does CPU stand for?",
      options: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Core Processing User"],
      answer: "Central Processing Unit",
      explanation: "The CPU executes instructions and processes data.",
    },
    {
      question: "Which language is primarily used to structure web pages?",
      options: ["Python", "HTML", "SQL", "C++"],
      answer: "HTML",
      explanation: "HTML structures content displayed on web pages.",
    },
    {
      question: "What does RAM stand for?",
      options: ["Read Access Memory", "Random Access Memory", "Rapid Application Memory", "Run Active Memory"],
      answer: "Random Access Memory",
      explanation: "RAM temporarily stores data currently used by a computer.",
    },
    {
      question: "Which device is used to move a cursor on a computer?",
      options: ["Printer", "Monitor", "Mouse", "Speaker"],
      answer: "Mouse",
      explanation: "A mouse is a pointing device used to control a cursor.",
    },
    {
      question: "Which of these is an operating system?",
      options: ["Microsoft Word", "Windows", "Google Chrome", "Photoshop"],
      answer: "Windows",
      explanation: "Windows is an operating system that manages computer hardware and software.",
    },
    {
      question: "What does URL stand for?",
      options: ["Universal Reading Link", "Uniform Resource Locator", "Unified Reference Location", "User Routing Link"],
      answer: "Uniform Resource Locator",
      explanation: "A URL is the address used to locate a resource on the internet.",
    },
    {
      question: "Which one is an input device?",
      options: ["Monitor", "Printer", "Keyboard", "Speaker"],
      answer: "Keyboard",
      explanation: "A keyboard is used to input data into a computer.",
    },
    {
      question: "What is the primary purpose of a web browser?",
      options: ["Edit hardware", "Access websites", "Manage electricity", "Compile all programs"],
      answer: "Access websites",
      explanation: "Web browsers retrieve and display content from the internet.",
    },
    {
      question: "Which number system uses only 0 and 1?",
      options: ["Decimal", "Hexadecimal", "Binary", "Octal"],
      answer: "Binary",
      explanation: "Binary is a base-2 number system.",
    },
    {
      question: "Which of these is commonly used to store files permanently?",
      options: ["RAM", "Cache", "SSD", "CPU register"],
      answer: "SSD",
      explanation: "An SSD is non-volatile storage that retains files without power.",
    },
  ],

  Medium: [
    {
      question: "What is the time complexity of binary search on a sorted array?",
      options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
      answer: "O(log n)",
      explanation: "Binary search halves the search space at each iteration.",
    },
    {
      question: "Which SQL command retrieves data from a database?",
      options: ["INSERT", "UPDATE", "SELECT", "DELETE"],
      answer: "SELECT",
      explanation: "SELECT retrieves records from one or more database tables.",
    },
    {
      question: "What is a primary key in a relational database?",
      options: ["A duplicate field", "A unique identifier for a row", "A password", "A database backup"],
      answer: "A unique identifier for a row",
      explanation: "A primary key uniquely identifies each record in a table.",
    },
    {
      question: "Which HTTP status code usually means a successful request?",
      options: ["404", "500", "200", "301"],
      answer: "200",
      explanation: "HTTP 200 indicates that the request succeeded.",
    },
    {
      question: "What is the purpose of a foreign key?",
      options: ["Encrypt data", "Link related tables", "Delete duplicates automatically", "Sort a table"],
      answer: "Link related tables",
      explanation: "A foreign key references a key in another table and helps establish relationships.",
    },
    {
      question: "Which data structure follows FIFO?",
      options: ["Stack", "Queue", "Tree", "Graph"],
      answer: "Queue",
      explanation: "A queue follows First In, First Out order.",
    },
    {
      question: "What is the main purpose of an API?",
      options: ["Increase screen brightness", "Allow software systems to communicate", "Store operating systems", "Replace databases"],
      answer: "Allow software systems to communicate",
      explanation: "APIs define interfaces through which software components interact.",
    },
    {
      question: "Which JavaScript keyword declares a block-scoped variable that can be reassigned?",
      options: ["const", "let", "static", "define"],
      answer: "let",
      explanation: "let declares a block-scoped variable that can be reassigned.",
    },
    {
      question: "What does CSS primarily control?",
      options: ["Database queries", "Web page presentation", "Server authentication", "Network routing"],
      answer: "Web page presentation",
      explanation: "CSS controls styling and layout of web content.",
    },
    {
      question: "Which protocol is commonly used to securely transfer web data?",
      options: ["FTP", "HTTP", "HTTPS", "SMTP"],
      answer: "HTTPS",
      explanation: "HTTPS encrypts communication using TLS.",
    },
  ],

  Hard: [
    {
      question: "What is the worst-case time complexity of quicksort?",
      options: ["O(n)", "O(log n)", "O(n log n)", "O(n²)"],
      answer: "O(n²)",
      explanation: "Highly unbalanced partitions can lead to quadratic time.",
    },
    {
      question: "Which normal form primarily removes partial dependencies?",
      options: ["1NF", "2NF", "3NF", "BCNF"],
      answer: "2NF",
      explanation: "Second Normal Form removes partial dependencies on a composite key.",
    },
    {
      question: "What is a deadlock in operating systems?",
      options: ["A program compiling slowly", "Processes waiting indefinitely for resources held by each other", "A failed database query", "A network cable fault"],
      answer: "Processes waiting indefinitely for resources held by each other",
      explanation: "Deadlocks occur when processes form a circular wait for resources.",
    },
    {
      question: "Which algorithm finds shortest paths from a source in a graph with non-negative edge weights?",
      options: ["Depth-First Search", "Bubble Sort", "Dijkstra's Algorithm", "Binary Search"],
      answer: "Dijkstra's Algorithm",
      explanation: "Dijkstra's algorithm computes shortest paths when edge weights are non-negative.",
    },
    {
      question: "What is the average-case lookup complexity of a hash table?",
      options: ["O(n)", "O(log n)", "O(1)", "O(n log n)"],
      answer: "O(1)",
      explanation: "Hash tables provide constant-time average lookup with a suitable hash function.",
    },
    {
      question: "Which ACID property ensures committed transactions survive system failure?",
      options: ["Atomicity", "Consistency", "Isolation", "Durability"],
      answer: "Durability",
      explanation: "Durability means committed changes persist even after failures.",
    },
    {
      question: "What is the primary purpose of virtual memory?",
      options: ["Increase CPU clock speed", "Provide an abstraction of larger memory using storage", "Replace the operating system", "Improve network bandwidth"],
      answer: "Provide an abstraction of larger memory using storage",
      explanation: "Virtual memory extends the apparent address space using secondary storage.",
    },
    {
      question: "In TCP, what is the purpose of the three-way handshake?",
      options: ["Encrypt a file", "Establish a connection", "Resolve a domain name", "Transfer an IP address"],
      answer: "Establish a connection",
      explanation: "SYN, SYN-ACK and ACK establish a TCP connection.",
    },
    {
      question: "Which design principle encourages a class to have only one reason to change?",
      options: ["Open-Closed Principle", "Single Responsibility Principle", "Dependency Inversion", "Interface Segregation"],
      answer: "Single Responsibility Principle",
      explanation: "The Single Responsibility Principle states that a class should have one responsibility.",
    },
    {
      question: "What is the primary difference between process and thread?",
      options: ["Threads cannot execute code", "Processes share all memory", "Threads exist within a process and typically share its resources", "Processes are always faster"],
      answer: "Threads exist within a process and typically share its resources",
      explanation: "Threads within a process share resources, while processes have separate address spaces.",
    },
  ],
};
