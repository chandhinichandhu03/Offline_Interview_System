import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ─────────────────────────────────────────────
// QUESTION BANK (With clean starter codes & 1000-case fuzzing drivers)
// ─────────────────────────────────────────────

const QUESTION_BANK = {
  biology: [
    { q: 'Which organelle is called the "powerhouse of the cell"?', options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi apparatus'], answer: 1, explanation: 'Mitochondria produce ATP through cellular respiration, earning them the nickname "powerhouse of the cell".' },
    { q: 'DNA replication occurs during which phase of the cell cycle?', options: ['G1 phase', 'S phase', 'G2 phase', 'M phase'], answer: 1, explanation: 'The S (synthesis) phase is when DNA replication takes place, duplicating the genetic material.' },
    { q: 'Which of the following is NOT a function of the cell membrane?', options: ['Selective permeability', 'Cell signaling', 'Protein synthesis', 'Cell communication'], answer: 2, explanation: 'Protein synthesis occurs in ribosomes (rough ER), not in the cell membrane.' },
    { q: 'What type of bond holds the two strands of DNA together?', options: ['Covalent bonds', 'Ionic bonds', 'Hydrogen bonds', 'Peptide bonds'], answer: 2, explanation: 'Hydrogen bonds between complementary base pairs (A-T and G-C) hold the double helix together.' },
    { q: 'Which process converts glucose to pyruvate?', options: ['Krebs cycle', 'Glycolysis', 'Oxidative phosphorylation', 'Calvin cycle'], answer: 1, explanation: 'Glycolysis breaks down glucose (6C) into two pyruvate molecules (3C each) in the cytoplasm.' },
    { q: 'Mendel\'s Law of Independent Assortment applies to genes located on:', options: ['The same chromosome', 'Different chromosomes', 'The X chromosome only', 'Mitochondrial DNA'], answer: 1, explanation: 'Genes on different (non-homologous) chromosomes assort independently during meiosis.' },
    { q: 'Which molecule carries amino acids to the ribosome during translation?', options: ['mRNA', 'rRNA', 'tRNA', 'snRNA'], answer: 2, explanation: 'Transfer RNA (tRNA) has an anticodon loop that matches mRNA codons and a 3\' CCA end that carries the amino acid.' },
    { q: 'The process by which plants make food using sunlight is called:', options: ['Respiration', 'Fermentation', 'Photosynthesis', 'Chemosynthesis'], answer: 2, explanation: 'Photosynthesis converts light energy, CO₂, and H₂O into glucose and O₂ using chlorophyll.' },
    { q: 'Which blood cells are responsible for immune defense?', options: ['Erythrocytes', 'Thrombocytes', 'Leukocytes', 'Reticulocytes'], answer: 2, explanation: 'Leukocytes (white blood cells) are the key cells of the immune system.' },
    { q: 'Osmosis is the movement of water across a semi-permeable membrane from a region of:', options: ['High solute to low solute', 'Low solute to high solute', 'High pressure to low pressure', 'Low temperature to high temperature'], answer: 1, explanation: 'Water moves by osmosis from areas of lower solute concentration (higher water potential) to higher solute concentration.' },
  ],
  physics: [
    { q: 'What is the SI unit of electric current?', options: ['Volt', 'Ohm', 'Ampere', 'Watt'], answer: 2, explanation: 'The Ampere (A) is the SI base unit for electric current, defined as one coulomb per second.' },
    { q: "Newton's Second Law of Motion states that Force equals:", options: ['Mass × Velocity', 'Mass × Acceleration', 'Mass × Distance', 'Momentum / Time'], answer: 1, explanation: 'F = ma. Force equals mass times acceleration.' },
    { q: 'Which type of wave requires a medium to propagate?', options: ['Electromagnetic wave', 'Light wave', 'Mechanical wave', 'Radio wave'], answer: 2, explanation: 'Mechanical waves (sound, seismic) require a medium. Electromagnetic waves travel through vacuum.' },
    { q: 'The principle of conservation of energy states that energy:', options: ['Can be created from nothing', 'Cannot be created or destroyed', 'Is always lost as heat', 'Increases in isolated systems'], answer: 1, explanation: 'The first law of thermodynamics: total energy of an isolated system is conserved.' },
    { q: 'What is the speed of light in vacuum (approximately)?', options: ['3×10⁶ m/s', '3×10⁸ m/s', '3×10¹⁰ m/s', '3×10⁴ m/s'], answer: 1, explanation: 'The speed of light c ≈ 3×10⁸ m/s.' },
  ],
  chemistry: [
    { q: 'What is the molecular formula for water?', options: ['HO', 'H₂O', 'H₂O₂', 'OH'], answer: 1, explanation: 'Water (H₂O) has 2 hydrogen atoms and 1 oxygen atom.' },
    { q: 'Which type of bond involves sharing of electron pairs?', options: ['Ionic bond', 'Covalent bond', 'Hydrogen bond', 'Metallic bond'], answer: 1, explanation: 'Covalent bonds form when atoms share electron pairs, typically between nonmetals.' },
    { q: 'The pH of a neutral solution at 25°C is:', options: ['0', '7', '14', '1'], answer: 1, explanation: 'Pure water at 25°C has pH = 7 (neutral).' },
    { q: 'Which element has the highest electronegativity?', options: ['Oxygen', 'Chlorine', 'Nitrogen', 'Fluorine'], answer: 3, explanation: 'Fluorine (F) has the highest electronegativity value of 3.98.' },
    { q: 'Avogadro\'s number is approximately:', options: ['6.022 × 10²¹', '6.022 × 10²³', '6.022 × 10²⁵', '6.022 × 10²⁰'], answer: 1, explanation: 'Avogadro\'s number ≈ 6.022 × 10²³ mol⁻¹.' },
  ],
  algebra: [
    { q: 'What is the value of the determinant of a 2x2 matrix with rows [2, 3] and [1, 5]?', options: ['7', '13', '10', '1'], answer: 0, explanation: 'Det = (2 * 5) - (3 * 1) = 10 - 3 = 7.' },
    { q: 'Solve for x: 3x + 5 = 20.', options: ['x = 3', 'x = 5', 'x = 15', 'x = 4'], answer: 1, explanation: '3x = 15 => x = 5.' },
    { q: 'If log₂(x) = 5, what is x?', options: ['10', '25', '32', '64'], answer: 2, explanation: '2⁵ = 32.' },
    { q: 'What is the sum of the roots of the quadratic equation x² - 5x + 6 = 0?', options: ['-5', '5', '6', '1'], answer: 1, explanation: 'The sum of roots of ax² + bx + c is -b/a. Here, -(-5)/1 = 5.' },
    { q: 'What is the value of the discriminant of x² + 4x + 4 = 0?', options: ['0', '8', '16', '-8'], answer: 0, explanation: 'Discriminant D = b² - 4ac = 4² - 4(1)(4) = 16 - 16 = 0.' },
  ],
  calculus: [
    { q: 'What is the derivative of x³ with respect to x?', options: ['3x', 'x²', '3x²', '2x³'], answer: 2, explanation: 'd/dx[xⁿ] = n·xⁿ⁻¹. For x³, it is 3x².' },
    { q: 'What is the derivative of e^x with respect to x?', options: ['xe^(x-1)', 'e^x', 'ln(x)', 'e^(x-1)'], answer: 1, explanation: 'The derivative of e^x is e^x.' },
    { q: 'What is the limit of (x² - 4)/(x - 2) as x approaches 2?', options: ['0', '2', '4', 'Undefined'], answer: 2, explanation: 'Simplify to x+2 (for x≠2). The limit as x->2 is 2+2 = 4.' },
    { q: 'What is the indefinite integral ∫ (1/x) dx?', options: ['ln|x| + C', '-1/x² + C', 'x + C', 'log₁₀(x) + C'], answer: 0, explanation: 'The integral of 1/x is natural log of absolute value of x plus constant C.' },
    { q: 'What is the derivative of ln(x) with respect to x?', options: ['e^x', '1/x', 'x', '1/x²'], answer: 1, explanation: 'd/dx[ln(x)] = 1/x.' },
  ],
  trigonometry: [
    { q: 'What is the exact value of sin(π/6)?', options: ['1/2', '√3/2', '√2/2', '1'], answer: 0, explanation: 'sin(30°) = sin(π/6) = 1/2.' },
    { q: 'Which of the following is equivalent to sec²θ?', options: ['1 - tan²θ', '1 + tan²θ', '1 + cot²θ', '1 / sin²θ'], answer: 1, explanation: 'Pythagorean identity states: 1 + tan²θ = sec²θ.' },
    { q: 'What is the period of the function y = cos(2x)?', options: ['2π', 'π', 'π/2', '4π'], answer: 1, explanation: 'The period of cos(Bx) is 2π/|B|. Here, 2π/2 = π.' },
    { q: 'What is the value of tan(π/4)?', options: ['0', '1/2', '1', '√3'], answer: 2, explanation: 'tan(45°) = tan(π/4) = 1.' },
    { q: 'In a right-angled triangle, what ratio defines sin(θ)?', options: ['Adjacent / Hypotenuse', 'Opposite / Hypotenuse', 'Opposite / Adjacent', 'Hypotenuse / Opposite'], answer: 1, explanation: 'Sine is defined as the ratio of Opposite side to Hypotenuse.' },
  ],
  statistics: [
    { q: 'What is the probability of rolling a sum of 7 with two fair six-sided dice?', options: ['1/12', '1/6', '5/36', '1/36'], answer: 1, explanation: 'Favorable outcomes: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) -> 6 outcomes out of 36 total = 1/6.' },
    { q: 'What is the median of the dataset [3, 12, 7, 15, 9]?', options: ['7', '9', '12', '9.2'], answer: 1, explanation: 'Sorted dataset: [3, 7, 9, 12, 15]. The middle value is 9.' },
    { q: 'In a standard normal distribution, approximately what percent of data falls within one standard deviation of the mean?', options: ['50%', '68%', '95%', '99.7%'], answer: 1, explanation: 'The empirical rule states that approx 68% of values lie within 1 standard deviation.' },
    { q: 'If A and B are independent events, what does P(A and B) equal?', options: ['P(A) + P(B)', 'P(A) * P(B)', 'P(A|B) + P(B)', 'P(A) - P(B)'], answer: 1, explanation: 'For independent events, the joint probability is the product of their individual probabilities.' },
  ],
  number_theory: [
    { q: 'What is the Greatest Common Divisor (GCD) of 48 and 180?', options: ['6', '12', '24', '4'], answer: 1, explanation: '48 = 2⁴ * 3. 180 = 2² * 3² * 5. GCD is 2² * 3 = 12.' },
    { q: 'Which of the following is a prime number?', options: ['51', '57', '79', '91'], answer: 2, explanation: '51 = 3*17, 57 = 3*19, 91 = 7*13. 79 has no positive divisors other than 1 and itself.' },
    { q: 'According to Fermat\'s Little Theorem, if p is prime and a is not divisible by p, then a^(p-1) mod p is:', options: ['0', '1', 'p-1', 'a'], answer: 1, explanation: 'Fermat\'s Little Theorem states that a^(p-1) ≡ 1 (mod p) for prime p.' },
    { q: 'What is the sum of the first 10 positive integers?', options: ['45', '50', '55', '60'], answer: 2, explanation: 'Sum = n(n+1)/2 = 10 * 11 / 2 = 55.' },
  ],
  java_oops: [
    { q: 'Which keyword is used to prevent method overriding in Java?', options: ['static', 'abstract', 'final', 'private'], answer: 2, explanation: 'The `final` keyword prevents a method from being overridden in subclasses.' },
    { q: 'What is the output of: System.out.println(10 + 20 + "30");', options: ['"102030"', '"3030"', '60', '"30"'], answer: 1, explanation: 'Left-to-right: 10+20=30 (int), then 30+"30"="3030" (string).' },
    { q: 'Which OOP principle allows one class to inherit properties of another?', options: ['Encapsulation', 'Polymorphism', 'Abstraction', 'Inheritance'], answer: 3, explanation: 'Inheritance allows a subclass to acquire properties and behaviors of a parent class.' },
    { q: 'In Java, an interface can contain (Java 8+):', options: ['Only abstract methods', 'Only static methods', 'Abstract, default, and static methods', 'Concrete methods only'], answer: 2, explanation: 'Since Java 8, interfaces can have abstract, default, and static methods.' },
    { q: 'Which access modifier makes a member accessible only within its class?', options: ['public', 'protected', 'default', 'private'], answer: 3, explanation: '`private` restricts access to only within the declaring class.' },
  ],
  data_structures: [
    { q: 'What is the time complexity of binary search on a sorted array?', options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'], answer: 2, explanation: 'Binary search halves the search space each step, giving O(log n) time complexity.' },
    { q: 'Which data structure follows LIFO (Last In, First Out)?', options: ['Queue', 'Stack', 'Linked List', 'Tree'], answer: 1, explanation: 'A Stack follows LIFO — the last element pushed is the first one popped.' },
    { q: 'What is the worst-case time complexity of quicksort?', options: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], answer: 2, explanation: 'Quicksort\'s worst case is O(n²) when the pivot is always the smallest or largest element.' },
    { q: 'In a Binary Search Tree (BST), nodes in the left subtree are:', options: ['Greater than root', 'Less than root', 'Equal to root', 'Random'], answer: 1, explanation: 'BST property: left subtree values < node value.' },
  ],
  cs_languages_mixed: [
    { q: 'Python: What is the output of print(3 * "3") in Python?', options: ['"9"', '"333"', '9', 'SyntaxError'], answer: 1, explanation: 'In Python, multiplying a string by an integer repeats it.' },
    { q: 'JavaScript: Which operator compares both value and type in JavaScript?', options: ['==', '===', '=', 'equals'], answer: 1, explanation: 'The strict equality operator (===) compares both value and type.' },
    { q: 'C++: Which keyword is used to allocate memory dynamically on the heap in C++?', options: ['malloc', 'alloc', 'new', 'create'], answer: 2, explanation: 'C++ uses `new` to allocate heap memory.' },
    { q: 'C: Which standard function is used to free dynamically allocated heap memory in C?', options: ['delete', 'remove', 'free()', 'clear'], answer: 2, explanation: 'In C, `free()` deallocates heap blocks.' },
    { q: 'Go: In Go, what is the default initial value of a boolean variable?', options: ['nil', 'true', 'false', '0'], answer: 2, explanation: 'Boolean variables default to `false` in Go.' },
    { q: 'Rust: What concept does Rust use to manage memory safety without a garbage collector?', options: ['Reference Counting', 'Ownership & Borrowing', 'Smart Pointers', 'Manual free'], answer: 1, explanation: 'Rust manages memory using an ownership system.' },
    { q: 'Swift: Which keyword is used to declare a constant value in Swift?', options: ['const', 'let', 'val', 'var'], answer: 1, explanation: 'Swift uses `let` for constants.' },
    { q: 'Kotlin: How do you declare a read-only variable in Kotlin?', options: ['const', 'let', 'val', 'var'], answer: 2, explanation: 'Kotlin uses `val` for read-only variables.' },
  ],
  cs_dbms_networks: [
    { q: 'SQL: Which SQL clause is used to filter results computed by aggregate functions?', options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], answer: 1, explanation: '`HAVING` filters group summaries; `WHERE` filters input rows.' },
    { q: 'SQL: Which join returns all rows from the left table, and matching rows from the right?', options: ['INNER JOIN', 'FULL OUTER JOIN', 'LEFT JOIN', 'RIGHT JOIN'], answer: 2, explanation: '`LEFT JOIN` returns all rows from the left, plus matched columns from the right.' },
    { q: 'DBMS: What does ACID stand for in database transaction management?', options: ['Atomicity, Consistency, Isolation, Durability', 'Algorithm, Cache, Index, Directory', 'Access, Control, Integrity, Data', 'Active, Concurrent, Indexed, Distributed'], answer: 0, explanation: 'ACID stands for Atomicity, Consistency, Isolation, and Durability.' },
    { q: 'OS: What is a page fault in virtual memory management?', options: ['A hardware crash', 'An access to a page that is not currently loaded in RAM', 'A corrupted memory sector', 'An out of memory error'], answer: 1, explanation: 'A page fault is raised when a program accesses page table entries not mapped to physical RAM.' },
    { q: 'Networking: At which layer of the OSI model does the Internet Protocol (IP) operate?', options: ['Transport Layer', 'Data Link Layer', 'Network Layer', 'Session Layer'], answer: 2, explanation: 'IP operates at Layer 3 (Network Layer).' },
  ],
  excel_literacy: [
    { q: 'Excel: Which function counts the number of cells in a range that contain numbers?', options: ['COUNTA', 'COUNT', 'NUMBERS', 'SUM'], answer: 1, explanation: '`COUNT` counts numeric values; `COUNTA` counts any non-empty cells.' },
    { q: 'Excel: In Excel, what error is displayed when a formula tries to divide a number by zero?', options: ['#VALUE!', '#NULL!', '#DIV/0!', '#REF!'], answer: 2, explanation: 'Excel reports `#DIV/0!` for division by zero.' },
    { q: 'Excel: What prefix symbol must be written first in a cell to start any formula?', options: ['@', '=', '$', '+'], answer: 1, explanation: 'All formulas in Microsoft Excel must begin with an equals sign (=).' },
    { q: 'Excel: What character is used to lock a column or row reference to make it absolute?', options: ['#', '&', '$', '*'], answer: 2, explanation: 'The dollar sign ($) locks the references.' },
    { q: 'Word: What is the shortcut key combination to copy selected text to the clipboard in Windows?', options: ['Ctrl + X', 'Ctrl + V', 'Ctrl + C', 'Ctrl + Z'], answer: 2, explanation: 'Ctrl+C copies selected text.' },
  ],
  coding_practice: [
    {
      q: 'Write a function `solution(a, b)` that RETURNS the sum of two integers `a` and `b`.\n\n⚠️ IMPORTANT:\n• Your function must RETURN a value, not print it\n• Do NOT use input() — parameters a and b are passed directly by the driver\n• The driver calls solution(a, b) and checks the returned value\n\nThe program will be tested against 1000 randomized test cases.',
      type: 'coding',
      title: 'Sum of Two Integers',
      topic: 'Basic Math',
      difficulty: 'easy',
      starterCodes: {
        python: 'def solution(a, b):\n    # RETURN the sum — do NOT use input() or print()\n    # The driver calls: solution(a, b) and checks return value\n    return a + b  # Replace with your logic',
        javascript: 'function solution(a, b) {\n    // RETURN the sum — do NOT use prompt() or console.log()\n    return a + b; // Replace with your logic\n}',
        java: 'public class Solution {\n    public int solution(int a, int b) {\n        // RETURN the sum — parameters are passed directly\n        return a + b; // Replace with your logic\n    }\n}',
        cpp: 'int solution(int a, int b) {\n    // RETURN the sum — parameters are passed directly\n    return a + b; // Replace with your logic\n}'
      },
      drivers: {
        python: '\n# Driver Code\nimport random\nimport sys\ntry:\n    for _ in range(1000):\n        a = random.randint(-10000, 10000)\n        b = random.randint(-10000, 10000)\n        if solution(a, b) != a + b:\n            print(f"Failed test case input: a={a}, b={b}. Expected: {a+b}, Got: {solution(a,b)}")\n            sys.exit(1)\n    print("All 1000 test cases passed!")\nexcept Exception as e:\n    print(f"Runtime Error: {e}")\n    sys.exit(1)\n',
        javascript: '\n// Driver Code\ntry {\n    for (let i = 0; i < 1000; i++) {\n        const a = Math.floor(Math.random() * 20000) - 10000;\n        const b = Math.floor(Math.random() * 20000) - 10000;\n        if (solution(a, b) !== a + b) {\n            console.log(`Failed test case input: a=${a}, b=${b}. Expected: ${a+b}, Got: ${solution(a,b)}`);\n            process.exit(1);\n        }\n    }\n    console.log("All 1000 test cases passed!");\n} catch (e) {\n    console.log("Runtime Error: " + e.message);\n    process.exit(1);\n}\n',
        java: '\nclass Runner {\n    public static void main(String[] args) {\n        try {\n            Solution sol = new Solution();\n            java.util.Random rand = new java.util.Random();\n            for (int i = 0; i < 1000; i++) {\n                int a = rand.nextInt(20000) - 10000;\n                int b = rand.nextInt(20000) - 10000;\n                if (sol.solution(a, b) != a + b) {\n                    System.out.println("Failed test case input: a=" + a + ", b=" + b + ". Expected: " + (a+b) + ", Got: " + sol.solution(a, b));\n                    System.exit(1);\n                }\n            }\n            System.out.println("All 1000 test cases passed!");\n        } catch (Exception e) {\n            System.out.println("Runtime Error: " + e.getMessage());\n            System.exit(1);\n        }\n    }\n}\n',
        cpp: '\n#include <cstdlib>\nint main() {\n    try {\n        for (int i = 0; i < 1000; i++) {\n            int a = rand() % 20000 - 10000;\n            int b = rand() % 20000 - 10000;\n            if (solution(a, b) != a + b) {\n                cout << "Failed test case input: a=" << a << ", b=" << b << ". Expected: " << (a+b) << ", Got: " << solution(a, b) << endl;\n                return 1;\n            }\n        }\n        cout << "All 1000 test cases passed!" << endl;\n        return 0;\n    } catch (exception& e) {\n        cout << "Runtime Error: " << e.what() << endl;\n        return 1;\n    }\n}\n'
      },
      testCases: [
        { input: 'a=5, b=10', expected: '15' },
        { input: 'a=-3, b=4', expected: '1' },
        { input: 'a=0, b=0', expected: '0' },
        { input: 'a=100, b=-100', expected: '0' },
        { input: 'a=-999, b=1', expected: '-998' },
      ],
      explanation: 'Returns the sum of two integers directly.'
    },
    {
      q: 'Write a function `solution(nums)` that finds and RETURNS the maximum value in an array `nums`.\n\n⚠️ IMPORTANT:\n• RETURN the max value — do NOT use print() or input()\n• nums is passed as a list/array directly by the driver\n• Do NOT read from stdin\n\nThe program will be tested against 1000 randomized arrays.',
      type: 'coding',
      title: 'Find Maximum Element',
      topic: 'Arrays',
      difficulty: 'easy',
      starterCodes: {
        python: 'def solution(nums):\n    # RETURN the maximum value — do NOT use input() or print()\n    # nums is already a Python list, e.g. [3, 1, 9, 2]\n    return max(nums)  # Replace with your logic',
        javascript: 'function solution(nums) {\n    // RETURN the maximum — nums is already an array\n    return Math.max(...nums); // Replace with your logic\n}',
        java: 'public class Solution {\n    public int solution(int[] nums) {\n        // RETURN the max value\n        int max = nums[0];\n        for (int n : nums) if (n > max) max = n;\n        return max; // Replace with your logic\n    }\n}',
        cpp: '#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint solution(vector<int>& nums) {\n    // RETURN the max value\n    return *max_element(nums.begin(), nums.end()); // Replace with your logic\n}'
      },
      drivers: {
        python: '\n# Driver Code\nimport random\nimport sys\ntry:\n    for _ in range(1000):\n        size = random.randint(1, 50)\n        nums = [random.randint(-10000, 10000) for _ in range(size)]\n        expected = max(nums)\n        actual = solution(nums)\n        if actual != expected:\n            print(f"Failed test case input: nums={nums[:10]}... Expected: {expected}, Got: {actual}")\n            sys.exit(1)\n    print("All 1000 test cases passed!")\nexcept Exception as e:\n    print(f"Runtime Error: {e}")\n    sys.exit(1)\n',
        javascript: '\n// Driver Code\ntry {\n    for (let i = 0; i < 1000; i++) {\n        const size = Math.floor(Math.random() * 50) + 1;\n        const nums = Array.from({length: size}, () => Math.floor(Math.random() * 20000) - 10000);\n        const expected = Math.max(...nums);\n        const actual = solution(nums);\n        if (actual !== expected) {\n            console.log(`Failed test case input: nums=${nums.slice(0, 10)}... Expected: ${expected}, Got: ${actual}`);\n            process.exit(1);\n        }\n    }\n    console.log("All 1000 test cases passed!");\n} catch (e) {\n    console.log("Runtime Error: " + e.message);\n    process.exit(1);\n}\n',
        java: '\nclass Runner {\n    public static void main(String[] args) {\n        try {\n            Solution sol = new Solution();\n            java.util.Random rand = new java.util.Random();\n            for (int i = 0; i < 1000; i++) {\n                int size = rand.nextInt(50) + 1;\n                int[] nums = new int[size];\n                int expected = Integer.MIN_VALUE;\n                for (int j = 0; j < size; j++) {\n                    nums[j] = rand.nextInt(20000) - 10000;\n                    expected = Math.max(expected, nums[j]);\n                }\n                int actual = sol.solution(nums);\n                if (actual != expected) {\n                    System.out.println("Failed test case length: " + size + ". Expected: " + expected + ", Got: " + actual);\n                    System.exit(1);\n                }\n            }\n            System.out.println("All 1000 test cases passed!");\n        } catch (Exception e) {\n            System.out.println("Runtime Error: " + e.getMessage());\n            System.exit(1);\n        }\n    }\n}\n',
        cpp: '\n#include <algorithm>\n#include <cstdlib>\nint main() {\n    try {\n        for (int i = 0; i < 1000; i++) {\n            int size = rand() % 50 + 1;\n            vector<int> nums(size);\n            int expected = -2e9;\n            for (int j = 0; j < size; j++) {\n                nums[j] = rand() % 20000 - 10000;\n                expected = max(expected, nums[j]);\n            }\n            int actual = solution(nums);\n            if (actual != expected) {\n                cout << "Failed test case length: " << size << ". Expected: " << expected << ", Got: " << actual << endl;\n                return 1;\n            }\n        }\n        cout << "All 1000 test cases passed!" << endl;\n        return 0;\n    } catch (exception& e) {\n        cout << "Runtime Error: " << e.what() << endl;\n        return 1;\n    }\n}\n'
      },
      testCases: [
        { input: 'nums=[1, 5, 3, 9, 2]', expected: '9' },
        { input: 'nums=[-1, -5, -2]', expected: '-1' },
        { input: 'nums=[42]', expected: '42' },
        { input: 'nums=[0, 0, 0, 1]', expected: '1' },
        { input: 'nums=[100, 200, 150]', expected: '200' },
      ],
      explanation: 'Iterate through the array and track the largest element.'
    },
    {
      q: 'Write a function `solution(s)` that RETURNS the reversed version of string `s`.\n\n⚠️ IMPORTANT:\n• RETURN the reversed string — do NOT use print() or input()\n• s is passed as a string directly by the driver\n\nThe program will be tested against 1000 randomized strings.',
      type: 'coding',
      title: 'Reverse String',
      topic: 'Strings',
      difficulty: 'easy',
      starterCodes: {
        python: 'def solution(s):\n    # RETURN reversed string — do NOT use input() or print()\n    return s[::-1]  # Replace with your logic',
        javascript: 'function solution(s) {\n    // RETURN reversed string\n    return s.split("").reverse().join(""); // Replace with your logic\n}',
        java: 'public class Solution {\n    public String solution(String s) {\n        // RETURN reversed string\n        return new StringBuilder(s).reverse().toString();\n    }\n}',
        cpp: '#include <string>\n#include <algorithm>\nusing namespace std;\n\nstring solution(string s) {\n    // RETURN reversed string\n    reverse(s.begin(), s.end());\n    return s;\n}'
      },
      drivers: {
        python: '\n# Driver Code\nimport random\nimport sys\nimport string\ntry:\n    for _ in range(1000):\n        length = random.randint(1, 30)\n        s = "".join(random.choice(string.ascii_letters) for _ in range(length))\n        expected = s[::-1]\n        actual = solution(s)\n        if actual != expected:\n            print(f"Failed test case input: \'{s}\'. Expected: \'{expected}\', Got: \'{actual}\'")\n            sys.exit(1)\n    print("All 1000 test cases passed!")\nexcept Exception as e:\n    print(f"Runtime Error: {e}")\n    sys.exit(1)\n',
        javascript: '\n// Driver Code\ntry {\n    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";\n    for (let i = 0; i < 1000; i++) {\n        const length = Math.floor(Math.random() * 30) + 1;\n        let s = "";\n        for (let j = 0; j < length; j++) s += chars.charAt(Math.floor(Math.random() * chars.length));\n        const expected = s.split("").reverse().join("");\n        const actual = solution(s);\n        if (actual !== expected) {\n            console.log(`Failed test case input: \'${s}\'. Expected: \'${expected}\', Got: \'${actual}\'`);\n            process.exit(1);\n        }\n    }\n    console.log("All 1000 test cases passed!");\n} catch (e) {\n    console.log("Runtime Error: " + e.message);\n    process.exit(1);\n}\n',
        java: '\nclass Runner {\n    public static void main(String[] args) {\n        try {\n            Solution sol = new Solution();\n            java.util.Random rand = new java.util.Random();\n            String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";\n            for (int i = 0; i < 1000; i++) {\n                int length = rand.nextInt(30) + 1;\n                StringBuilder sb = new StringBuilder();\n                for (int j = 0; j < length; j++) {\n                    sb.append(chars.charAt(rand.nextInt(chars.length())));\n                }\n                String s = sb.toString();\n                String expected = new StringBuilder(s).reverse().toString();\n                String actual = sol.solution(s);\n                if (!actual.equals(expected)) {\n                    System.out.println("Failed test case input: \'" + s + "\'. Expected: \'" + expected + "\', Got: \'" + actual + "\'");\n                    System.exit(1);\n                }\n            }\n            System.out.println("All 1000 test cases passed!");\n        } catch (Exception e) {\n            System.out.println("Runtime Error: " + e.getMessage());\n            System.exit(1);\n        }\n    }\n}\n',
        cpp: '\n#include <algorithm>\n#include <cstdlib>\nint main() {\n    try {\n        string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";\n        for (int i = 0; i < 1000; i++) {\n            int length = rand() % 30 + 1;\n            string s = "";\n            for (int j = 0; j < length; j++) s += chars[rand() % chars.length()];\n            string expected = s;\n            reverse(expected.begin(), expected.end());\n            string actual = solution(s);\n            if (actual != expected) {\n                cout << "Failed test case input: \'" << s << "\'. Expected: \'" << expected << "\', Got: \'" << actual << "\'" << endl;\n                return 1;\n            }\n        }\n        cout << "All 1000 test cases passed!" << endl;\n        return 0;\n    } catch (exception& e) {\n        cout << "Runtime Error: " << e.what() << endl;\n        return 1;\n    }\n}\n'
      },
      testCases: [
        { input: 's="hello"', expected: '"olleh"' },
        { input: 's="abcde"', expected: '"edcba"' },
        { input: 's="a"', expected: '"a"' },
        { input: 's="racecar"', expected: '"racecar"' },
        { input: 's="OpenAI"', expected: '"IAnepO"' },
      ],
      explanation: 'Reverse the order of characters in the string.'
    },
    {
      q: 'Write a function `solution(s)` that RETURNS True/false indicating whether string `s` is a palindrome (case-insensitive).\n\n⚠️ IMPORTANT:\n• RETURN True or False — do NOT use print() or input()\n• s is passed directly as a string by the driver\n• Comparison should be case-insensitive\n\nThe program will be tested against 1000 randomized test cases.',
      type: 'coding',
      title: 'Check Palindrome',
      topic: 'Strings',
      difficulty: 'easy',
      starterCodes: {
        python: 'def solution(s):\n    # RETURN True/False — do NOT use input() or print()\n    s = s.lower()\n    return s == s[::-1]  # Replace with your logic',
        javascript: 'function solution(s) {\n    // RETURN true/false\n    const lower = s.toLowerCase();\n    return lower === lower.split("").reverse().join(""); // Replace\n}',
        java: 'public class Solution {\n    public boolean solution(String s) {\n        // RETURN true/false\n        String lower = s.toLowerCase();\n        return lower.equals(new StringBuilder(lower).reverse().toString());\n    }\n}',
        cpp: '#include <string>\n#include <algorithm>\nusing namespace std;\n\nbool solution(string s) {\n    // RETURN true/false\n    string lower = s;\n    transform(lower.begin(), lower.end(), lower.begin(), ::tolower);\n    string rev = lower;\n    reverse(rev.begin(), rev.end());\n    return lower == rev;\n}'
      },
      drivers: {
        python: '\n# Driver Code\nimport random\nimport sys\nimport string\ntry:\n    for _ in range(1000):\n        if random.random() > 0.5:\n            s = "".join(random.choice(string.ascii_lowercase) for _ in range(10))\n            s = s + s[::-1]\n        else:\n            s = "".join(random.choice(string.ascii_lowercase) for _ in range(20))\n        s = "".join(c.upper() if random.random() > 0.5 else c for c in s)\n        expected = s.lower() == s[::-1].lower()\n        actual = solution(s)\n        if bool(actual) != expected:\n            print(f"Failed test case input: \'{s}\'. Expected: {expected}, Got: {actual}")\n            sys.exit(1)\n    print("All 1000 test cases passed!")\nexcept Exception as e:\n    print(f"Runtime Error: {e}")\n    sys.exit(1)\n',
        javascript: '\n// Driver Code\ntry {\n    const chars = "abcdefghijklmnopqrstuvwxyz";\n    for (let i = 0; i < 1000; i++) {\n        let s = "";\n        if (Math.random() > 0.5) {\n            let sub = "";\n            for (let j = 0; j < 10; j++) sub += chars.charAt(Math.floor(Math.random() * chars.length));\n            s = sub + sub.split("").reverse().join("");\n        } else {\n            for (let j = 0; j < 20; j++) s += chars.charAt(Math.floor(Math.random() * chars.length));\n        }\n        let mixed = "";\n        for (let j = 0; j < s.length; j++) {\n            mixed += Math.random() > 0.5 ? s.charAt(j).toUpperCase() : s.charAt(j);\n        }\n        s = mixed;\n        const expected = s.toLowerCase() === s.toLowerCase().split("").reverse().join("");\n        const actual = solution(s);\n        if (!!actual !== expected) {\n            console.log(`Failed test case input: \'${s}\'. Expected: ${expected}, Got: ${actual}`);\n            process.exit(1);\n        }\n    }\n    console.log("All 1000 test cases passed!");\n} catch (e) {\n    console.log("Runtime Error: " + e.message);\n    process.exit(1);\n}\n',
        java: '\nclass Runner {\n    public static void main(String[] args) {\n        try {\n            Solution sol = new Solution();\n            java.util.Random rand = new java.util.Random();\n            String chars = "abcdefghijklmnopqrstuvwxyz";\n            for (int i = 0; i < 1000; i++) {\n                String s = "";\n                if (rand.nextBoolean()) {\n                    StringBuilder sb = new StringBuilder();\n                    for (int j = 0; j < 10; j++) sb.append(chars.charAt(rand.nextInt(chars.length())));\n                    String sub = sb.toString();\n                    s = sub + new StringBuilder(sub).reverse().toString();\n                } else {\n                    StringBuilder sb = new StringBuilder();\n                    for (int j = 0; j < 20; j++) sb.append(chars.charAt(rand.nextInt(chars.length())));\n                    s = sb.toString();\n                }\n                StringBuilder mixed = new StringBuilder();\n                for (int j = 0; j < s.length(); j++) {\n                    char c = s.charAt(j);\n                    mixed.append(rand.nextBoolean() ? Character.toUpperCase(c) : c);\n                }\n                s = mixed.toString();\n                String sLower = s.toLowerCase();\n                boolean expected = sLower.equals(new StringBuilder(sLower).reverse().toString());\n                boolean actual = sol.solution(s);\n                if (actual != expected) {\n                    System.out.println("Failed test case input: \'" + s + "\'. Expected: " + expected + ", Got: " + actual);\n                    System.exit(1);\n                }\n            }\n            System.out.println("All 1000 test cases passed!");\n        } catch (Exception e) {\n            System.out.println("Runtime Error: " + e.getMessage());\n            System.exit(1);\n        }\n    }\n}\n',
        cpp: '\n#include <algorithm>\n#include <cstdlib>\nint main() {\n    try {\n        string chars = "abcdefghijklmnopqrstuvwxyz";\n        for (int i = 0; i < 1000; i++) {\n            string s = "";\n            if (rand() % 2 == 0) {\n                string sub = "";\n                for (int j = 0; j < 10; j++) sub += chars[rand() % chars.length()];\n                string rev = sub;\n                reverse(rev.begin(), rev.end());\n                s = sub + rev;\n            } else {\n                for (int j = 0; j < 20; j++) s += chars[rand() % chars.length()];\n            }\n            for (int j = 0; j < s.length(); j++) {\n                if (rand() % 2 == 0) s[j] = toupper(s[j]);\n            }\n            string sLower = s;\n            for(auto &c : sLower) c = tolower(c);\n            string revLower = sLower;\n            reverse(revLower.begin(), revLower.end());\n            bool expected = sLower == revLower;\n            bool actual = solution(s);\n            if (actual != expected) {\n                cout << "Failed test case input: \'" << s << "\'. Expected: " << expected << ", Got: " << actual << endl;\n                return 1;\n            }\n        }\n        cout << "All 1000 test cases passed!" << endl;\n        return 0;\n    } catch (exception& e) {\n        cout << "Runtime Error: " << e.what() << endl;\n        return 1;\n    }\n}\n'
      },
      testCases: [
        { input: 's="racecar"', expected: 'True' },
        { input: 's="hello"', expected: 'False' },
        { input: 's="Madam"', expected: 'True' },
        { input: 's="abcba"', expected: 'True' },
        { input: 's="world"', expected: 'False' },
      ],
      explanation: 'A palindrome reads the same backwards as forwards (case-insensitive).'
    }
  ],

  // ── DSA Coding ───────────────────────────────────────────────────
  coding_dsa: [
    {
      q: 'Write a function `solution(nums)` that finds two numbers in array `nums` that add up to 0 and returns them as a sorted pair [a, b]. If no pair exists, return [-1, -1]. Tested against 1000 cases.',
      type: 'coding', title: 'Two Sum — Zero Target', topic: 'DSA · Arrays', difficulty: 'medium',
      starterCodes: {
        python: 'def solution(nums):\n    # Return [a, b] where a+b==0, or [-1,-1]\n    pass',
        javascript: 'function solution(nums) {\n    // Return [a, b] where a+b===0, or [-1,-1]\n}',
        java: 'import java.util.*;\npublic class Solution {\n    public int[] solution(int[] nums) {\n        return new int[]{-1, -1};\n    }\n}',
        cpp: '#include<vector>\nusing namespace std;\nvector<int> solution(vector<int>& nums) {\n    return {-1, -1};\n}'
      },
      drivers: {
        python: '\n# Driver\nimport random, sys\ntry:\n    for _ in range(1000):\n        size = random.randint(2, 40)\n        nums = [random.randint(-100, 100) for _ in range(size)]\n        seen = set(); expected = None\n        for n in nums:\n            if -n in seen: expected = sorted([n, -n]); break\n            seen.add(n)\n        if expected is None: expected = [-1, -1]\n        res = solution(nums)\n        got = sorted(res) if res != [-1, -1] else res\n        if got != expected:\n            print(f"Failed nums={nums[:5]} expected={expected} got={got}"); sys.exit(1)\n    print("All 1000 test cases passed!")\nexcept Exception as e:\n    print(f"Runtime Error: {e}"); sys.exit(1)\n',
        javascript: '\ntry {\n  for (let i = 0; i < 1000; i++) {\n    const nums = Array.from({length: Math.floor(Math.random()*40)+2}, () => Math.floor(Math.random()*201)-100);\n    const seen = new Set(); let expected = null;\n    for (const n of nums) { if (seen.has(-n)) { expected = [n,-n].sort((a,b)=>a-b); break; } seen.add(n); }\n    if (!expected) expected = [-1,-1];\n    const res = solution([...nums]);\n    const got = (res[0]===-1&&res[1]===-1) ? res : [...res].sort((a,b)=>a-b);\n    if (got[0]!==expected[0]||got[1]!==expected[1]) { console.log("Failed"); process.exit(1); }\n  }\n  console.log("All 1000 test cases passed!");\n} catch(e) { console.log("Runtime Error: "+e.message); process.exit(1); }\n',
        java: '\nclass Runner {\n  public static void main(String[] args) {\n    try {\n      Solution sol = new Solution();\n      java.util.Random rand = new java.util.Random();\n      for (int t = 0; t < 1000; t++) {\n        int size = rand.nextInt(40)+2;\n        int[] nums = new int[size];\n        for (int i=0;i<size;i++) nums[i]=rand.nextInt(201)-100;\n        java.util.Set<Integer> seen = new java.util.HashSet<>();\n        int[] expected = {-1,-1};\n        for (int n:nums){if(seen.contains(-n)){expected=new int[]{Math.min(n,-n),Math.max(n,-n)};break;}seen.add(n);}\n        int[] res = sol.solution(nums);\n        int[] got = (res[0]==-1&&res[1]==-1)?res:new int[]{Math.min(res[0],res[1]),Math.max(res[0],res[1])};\n        if(got[0]!=expected[0]||got[1]!=expected[1]){System.out.println("Failed");System.exit(1);}\n      }\n      System.out.println("All 1000 test cases passed!");\n    } catch(Exception e){System.out.println("Runtime Error: "+e.getMessage());System.exit(1);}\n  }\n}\n',
        cpp: '\n#include<algorithm>\n#include<unordered_set>\n#include<cstdlib>\nint main(){\n  for(int t=0;t<1000;t++){\n    int size=rand()%40+2;\n    vector<int> nums(size);\n    for(auto&x:nums) x=rand()%201-100;\n    unordered_set<int> seen; vector<int> expected={-1,-1};\n    for(int n:nums){if(seen.count(-n)){expected={min(n,-n),max(n,-n)};break;}seen.insert(n);}\n    auto res=solution(nums);\n    vector<int> got=(res[0]==-1&&res[1]==-1)?res:vector<int>{min(res[0],res[1]),max(res[0],res[1])};\n    if(got!=expected){cout<<"Failed"<<endl;return 1;}\n  }\n  cout<<"All 1000 test cases passed!"<<endl; return 0;\n}\n'
      },
      testCases: [{ input: '[3, -3, 7, 1]', expected: '[-3, 3]' }, { input: '[1, 2, 3]', expected: '[-1, -1]' }],
      explanation: 'Use a hash set. For each n, check if -n already exists in the set.'
    },
    {
      q: 'Write a function `solution(sorted_list)` that performs an inorder traversal of a BST (represented as a sorted array) and returns the elements in sorted order. Tested against 1000 cases.',
      type: 'coding', title: 'BST Inorder — Return Sorted', topic: 'DSA · Trees', difficulty: 'easy',
      starterCodes: {
        python: 'def solution(sorted_list):\n    # BST inorder == sorted. Return sorted version.\n    pass',
        javascript: 'function solution(sortedList) {\n    // Return sorted version\n}',
        java: 'import java.util.*;\npublic class Solution {\n    public List<Integer> solution(List<Integer> list) {\n        return new ArrayList<>();\n    }\n}',
        cpp: '#include<vector>\n#include<algorithm>\nusing namespace std;\nvector<int> solution(vector<int> arr) {\n    return arr;\n}'
      },
      drivers: {
        python: '\nimport random, sys\ntry:\n    for _ in range(1000):\n        size = random.randint(1, 30)\n        lst = sorted(random.sample(range(-200, 200), size))\n        res = solution(lst[:])\n        if sorted(res) != lst:\n            print(f"Failed: expected={lst}, got={res}"); sys.exit(1)\n    print("All 1000 test cases passed!")\nexcept Exception as e:\n    print(f"Runtime Error: {e}"); sys.exit(1)\n',
        javascript: '\ntry {\n  for(let i=0;i<1000;i++){\n    const s=new Set();\n    while(s.size<Math.floor(Math.random()*30)+1)s.add(Math.floor(Math.random()*401)-200);\n    const lst=[...s].sort((a,b)=>a-b);\n    const res=solution([...lst]);\n    if(JSON.stringify([...res].sort((a,b)=>a-b))!==JSON.stringify(lst)){console.log("Failed");process.exit(1);}\n  }\n  console.log("All 1000 test cases passed!");\n} catch(e){console.log("Runtime Error: "+e.message);process.exit(1);}\n',
        java: '\nimport java.util.*;\nclass Runner{public static void main(String[] a){try{Solution s=new Solution();Random r=new Random();for(int i=0;i<1000;i++){int sz=r.nextInt(30)+1;TreeSet<Integer> ts=new TreeSet<>();while(ts.size()<sz)ts.add(r.nextInt(401)-200);List<Integer> lst=new ArrayList<>(ts);List<Integer> res=s.solution(new ArrayList<>(lst));Collections.sort(res);if(!res.equals(lst)){System.out.println("Failed");System.exit(1);}}System.out.println("All 1000 test cases passed!");}catch(Exception e){System.out.println("Runtime Error: "+e.getMessage());System.exit(1);}}}\n',
        cpp: '\n#include<algorithm>\n#include<set>\n#include<cstdlib>\nint main(){for(int i=0;i<1000;i++){int sz=rand()%30+1;set<int>st;while((int)st.size()<sz)st.insert(rand()%401-200);vector<int>lst(st.begin(),st.end());auto res=solution(lst);sort(res.begin(),res.end());if(res!=lst){cout<<"Failed"<<endl;return 1;}}cout<<"All 1000 test cases passed!"<<endl;return 0;}\n'
      },
      testCases: [{ input: '[1, 3, 5, 7]', expected: '[1, 3, 5, 7]' }],
      explanation: 'BST inorder traversal always yields a sorted sequence — simply return the sorted input.'
    }
  ],

  // ── DBMS Coding ─────────────────────────────────────────────────
  coding_dbms: [
    {
      q: 'Write a function `solution(records)` where records is a list of dicts with keys `dept` (str) and `salary` (int). Return a dict mapping each dept to its average salary rounded to 2 decimal places. (Simulates SQL GROUP BY + AVG). Tested against 1000 cases.',
      type: 'coding', title: 'GROUP BY — Average Salary', topic: 'DBMS · Aggregation', difficulty: 'easy',
      starterCodes: {
        python: 'def solution(records):\n    # records = [{"dept": str, "salary": int}]\n    # Return {dept: avg_salary_2dp}\n    pass',
        javascript: 'function solution(records) {\n    // records = [{dept, salary}]\n    // Return {deptName: avgSalary}\n}',
        java: 'import java.util.*;\npublic class Solution {\n    public Map<String,Double> solution(List<Map<String,Object>> records) {\n        return new HashMap<>();\n    }\n}',
        cpp: '#include<map>\n#include<vector>\n#include<string>\nusing namespace std;\nmap<string,double> solution(vector<pair<string,int>> records) {\n    return {};\n}'
      },
      drivers: {
        python: '\nimport random, sys\nfrom collections import defaultdict\nDEPTS = ["Engineering","Marketing","Sales","HR","Finance"]\ntry:\n    for _ in range(1000):\n        records = [{"dept": random.choice(DEPTS), "salary": random.randint(30000,150000)} for _ in range(random.randint(3,20))]\n        expected = defaultdict(list)\n        for r in records: expected[r["dept"]].append(r["salary"])\n        expected = {d: round(sum(v)/len(v), 2) for d,v in expected.items()}\n        res = solution(records)\n        for dept, avg in expected.items():\n            if dept not in res or round(float(res[dept]),2) != avg:\n                print(f"Failed dept={dept} expected={avg} got={res.get(dept)}"); sys.exit(1)\n    print("All 1000 test cases passed!")\nexcept Exception as e:\n    print(f"Runtime Error: {e}"); sys.exit(1)\n',
        javascript: '\nconst DEPTS=["Engineering","Marketing","Sales","HR","Finance"];\ntry{\n  for(let i=0;i<1000;i++){\n    const n=Math.floor(Math.random()*18)+3;\n    const records=Array.from({length:n},()=>({dept:DEPTS[Math.floor(Math.random()*DEPTS.length)],salary:Math.floor(Math.random()*120000)+30000}));\n    const expected={};\n    for(const r of records){if(!expected[r.dept])expected[r.dept]=[];expected[r.dept].push(r.salary);}\n    for(const d in expected)expected[d]=Math.round(expected[d].reduce((a,b)=>a+b,0)/expected[d].length*100)/100;\n    const res=solution(records);\n    for(const[d,avg]of Object.entries(expected)){\n      if(Math.abs((res[d]||0)-avg)>0.01){console.log("Failed dept="+d);process.exit(1);}\n    }\n  }\n  console.log("All 1000 test cases passed!");\n}catch(e){console.log("Runtime Error: "+e.message);process.exit(1);}\n',
        java: '\nimport java.util.*;\nclass Runner{public static void main(String[] a){try{Solution s=new Solution();Random r=new Random();String[]D={"Engineering","Marketing","Sales","HR","Finance"};for(int t=0;t<1000;t++){int n=r.nextInt(18)+3;List<Map<String,Object>>rec=new ArrayList<>();for(int i=0;i<n;i++){Map<String,Object>m=new HashMap<>();m.put("dept",D[r.nextInt(D.length)]);m.put("salary",r.nextInt(120000)+30000);rec.add(m);}Map<String,List<Integer>>eg=new HashMap<>();for(Map<String,Object>m:rec){String d=(String)m.get("dept");eg.computeIfAbsent(d,k->new ArrayList<>()).add((Integer)m.get("salary"));}Map<String,Double>expected=new HashMap<>();for(Map.Entry<String,List<Integer>>e:eg.entrySet()){double avg=e.getValue().stream().mapToInt(x->x).average().orElse(0);expected.put(e.getKey(),Math.round(avg*100.0)/100.0);}Map<String,Double>res=s.solution(rec);for(Map.Entry<String,Double>e:expected.entrySet()){Double got=res.get(e.getKey());if(got==null||Math.abs(got-e.getValue())>0.01){System.out.println("Failed dept="+e.getKey());System.exit(1);}}}System.out.println("All 1000 test cases passed!");}catch(Exception e){System.out.println("Runtime Error: "+e.getMessage());System.exit(1);}}}\n',
        cpp: '\n#include<map>\n#include<vector>\n#include<string>\n#include<cstdlib>\n#include<cmath>\nusing namespace std;\nint main(){string D[]={"Engineering","Marketing","Sales","HR","Finance"};for(int t=0;t<1000;t++){int n=rand()%18+3;vector<pair<string,int>>rec;for(int i=0;i<n;i++)rec.push_back({D[rand()%5],rand()%120000+30000});map<string,vector<int>>eg;for(auto&p:rec)eg[p.first].push_back(p.second);map<string,double>expected;for(auto&p:eg){double s=0;for(int v:p.second)s+=v;expected[p.first]=round(s/p.second.size()*100)/100;}auto res=solution(rec);for(auto&p:expected){if(res.find(p.first)==res.end()||abs(res[p.first]-p.second)>0.01){cout<<"Failed"<<endl;return 1;}}  }cout<<"All 1000 test cases passed!"<<endl;return 0;}\n'
      },
      testCases: [{ input: '[{dept:"Eng",salary:80000},{dept:"Eng",salary:60000},{dept:"HR",salary:50000}]', expected: '{Eng:70000.0, HR:50000.0}' }],
      explanation: 'Simulate SQL: GROUP BY dept → compute AVG(salary) → round to 2 decimals.'
    },
    {
      q: 'Write a function `solution(table_a, table_b)` where each is a list of dicts with key `id` (int). Return a sorted list of IDs that appear in BOTH tables (INNER JOIN on id). Tested against 1000 cases.',
      type: 'coding', title: 'INNER JOIN — Common IDs', topic: 'DBMS · SQL Logic', difficulty: 'medium',
      starterCodes: {
        python: 'def solution(table_a, table_b):\n    # Each table: [{"id": int, ...}]\n    # Return sorted list of IDs in both tables\n    pass',
        javascript: 'function solution(tableA, tableB) {\n    // Return sorted array of IDs in both tables\n}',
        java: 'import java.util.*;\npublic class Solution {\n    public List<Integer> solution(List<Map<String,Integer>> a, List<Map<String,Integer>> b) {\n        return new ArrayList<>();\n    }\n}',
        cpp: '#include<vector>\n#include<set>\nusing namespace std;\nvector<int> solution(vector<int> a, vector<int> b) {\n    return {};\n}'
      },
      drivers: {
        python: '\nimport random, sys\ntry:\n    for _ in range(1000):\n        pool = random.sample(range(1, 200), random.randint(20, 50))\n        a_ids = random.sample(pool, random.randint(5, len(pool)//2+1))\n        b_ids = random.sample(pool, random.randint(5, len(pool)//2+1))\n        table_a = [{"id": i, "val": random.randint(1,100)} for i in a_ids]\n        table_b = [{"id": i, "val": random.randint(1,100)} for i in b_ids]\n        expected = sorted(set(a_ids) & set(b_ids))\n        res = solution(table_a, table_b)\n        if sorted(res) != expected:\n            print(f"Failed expected={expected} got={sorted(res)}"); sys.exit(1)\n    print("All 1000 test cases passed!")\nexcept Exception as e:\n    print(f"Runtime Error: {e}"); sys.exit(1)\n',
        javascript: '\ntry{\n  for(let i=0;i<1000;i++){\n    const pool=Array.from({length:50},(_,j)=>j+1).sort(()=>Math.random()-0.5);\n    const a=pool.slice(0,25), b=pool.slice(10,35);\n    const tA=a.map(id=>({id,val:Math.floor(Math.random()*100)+1}));\n    const tB=b.map(id=>({id,val:Math.floor(Math.random()*100)+1}));\n    const setB=new Set(b);\n    const expected=a.filter(x=>setB.has(x)).sort((x,y)=>x-y);\n    const res=solution(tA,tB);\n    const got=[...res].sort((x,y)=>x-y);\n    if(JSON.stringify(got)!==JSON.stringify(expected)){console.log("Failed");process.exit(1);}\n  }\n  console.log("All 1000 test cases passed!");\n}catch(e){console.log("Runtime Error: "+e.message);process.exit(1);}\n',
        java: '\nimport java.util.*;\nclass Runner{public static void main(String[] args){try{Solution s=new Solution();Random r=new Random();for(int t=0;t<1000;t++){int[]pool=new int[50];for(int i=0;i<50;i++)pool[i]=i+1;List<Map<String,Integer>>ta=new ArrayList<>(),tb=new ArrayList<>();Set<Integer>sb=new HashSet<>();for(int i=0;i<25;i++){Map<String,Integer>m=new HashMap<>();m.put("id",pool[i]);m.put("val",r.nextInt(100)+1);ta.add(m);}for(int i=10;i<35;i++){Map<String,Integer>m=new HashMap<>();m.put("id",pool[i]);m.put("val",r.nextInt(100)+1);tb.add(m);sb.add(pool[i]);}List<Integer>ex=new ArrayList<>();for(int i=0;i<25;i++)if(sb.contains(pool[i]))ex.add(pool[i]);Collections.sort(ex);List<Integer>res=s.solution(ta,tb);Collections.sort(res);if(!res.equals(ex)){System.out.println("Failed");System.exit(1);}}System.out.println("All 1000 test cases passed!");}catch(Exception e){System.out.println("Runtime Error: "+e.getMessage());System.exit(1);}}}\n',
        cpp: '\n#include<set>\n#include<algorithm>\n#include<cstdlib>\nusing namespace std;\nint main(){for(int t=0;t<1000;t++){vector<int>a,b;for(int i=0;i<25;i++)a.push_back(i+1);for(int i=10;i<35;i++)b.push_back(i+1);auto res=solution(a,b);sort(res.begin(),res.end());set<int>sb(b.begin(),b.end());vector<int>ex;for(int x:a)if(sb.count(x))ex.push_back(x);sort(ex.begin(),ex.end());if(res!=ex){cout<<"Failed"<<endl;return 1;}}cout<<"All 1000 test cases passed!"<<endl;return 0;}\n'
      },
      testCases: [{ input: 'A=[{id:1},{id:2},{id:3}] B=[{id:2},{id:3},{id:4}]', expected: '[2, 3]' }],
      explanation: 'SQL INNER JOIN: use set intersection. Return sorted IDs common to both tables.'
    }
  ],

  // ── Math Coding ──────────────────────────────────────────────────
  coding_math: [
    {
      q: 'Write a function `solution(a, b)` that returns the Greatest Common Divisor (GCD) of two positive integers using the Euclidean algorithm. Tested against 1000 random cases.',
      type: 'coding', title: 'GCD — Euclidean Algorithm', topic: 'Math · Number Theory', difficulty: 'easy',
      starterCodes: {
        python: 'def solution(a, b):\n    # Return GCD(a, b)\n    pass',
        javascript: 'function solution(a, b) {\n    // Return GCD(a, b)\n}',
        java: 'public class Solution {\n    public int solution(int a, int b) {\n        return 0;\n    }\n}',
        cpp: 'int solution(int a, int b) {\n    return 0;\n}'
      },
      drivers: {
        python: '\nimport random, sys, math\ntry:\n    for _ in range(1000):\n        a = random.randint(1, 10000)\n        b = random.randint(1, 10000)\n        expected = math.gcd(a, b)\n        if solution(a, b) != expected:\n            print(f"Failed a={a} b={b} expected={expected}"); sys.exit(1)\n    print("All 1000 test cases passed!")\nexcept Exception as e:\n    print(f"Runtime Error: {e}"); sys.exit(1)\n',
        javascript: '\nfunction _gcd(a,b){return b===0?a:_gcd(b,a%b);}\ntry{\n  for(let i=0;i<1000;i++){\n    const a=Math.floor(Math.random()*10000)+1;\n    const b=Math.floor(Math.random()*10000)+1;\n    if(solution(a,b)!==_gcd(a,b)){console.log("Failed a="+a+" b="+b);process.exit(1);}\n  }\n  console.log("All 1000 test cases passed!");\n}catch(e){console.log("Runtime Error: "+e.message);process.exit(1);}\n',
        java: '\nclass Runner{static int gcd(int a,int b){return b==0?a:gcd(b,a%b);}public static void main(String[] a){try{Solution s=new Solution();java.util.Random r=new java.util.Random();for(int t=0;t<1000;t++){int x=r.nextInt(10000)+1,y=r.nextInt(10000)+1;if(s.solution(x,y)!=gcd(x,y)){System.out.println("Failed");System.exit(1);}}System.out.println("All 1000 test cases passed!");}catch(Exception e){System.out.println("Runtime Error: "+e.getMessage());System.exit(1);}}}\n',
        cpp: '\n#include<cstdlib>\nint _gcd(int a,int b){return b?_gcd(b,a%b):a;}\nint main(){for(int t=0;t<1000;t++){int a=rand()%10000+1,b=rand()%10000+1;if(solution(a,b)!=_gcd(a,b)){cout<<"Failed"<<endl;return 1;}}cout<<"All 1000 test cases passed!"<<endl;return 0;}\n'
      },
      testCases: [{ input: 'a=48, b=18', expected: '6' }, { input: 'a=100, b=75', expected: '25' }],
      explanation: 'Euclidean Algorithm: GCD(a,b) = GCD(b, a%b) until b=0, then return a.'
    },
    {
      q: 'Write a function `solution(n)` that returns True/1 if n is a prime number, False/0 otherwise. Handle edge cases n=0, n=1, n=2. Tested against 1000 cases including large primes.',
      type: 'coding', title: 'Prime Number Check', topic: 'Math · Number Theory', difficulty: 'easy',
      starterCodes: {
        python: 'def solution(n):\n    # Return True if n is prime, False otherwise\n    pass',
        javascript: 'function solution(n) {\n    // Return true if n is prime\n}',
        java: 'public class Solution {\n    public boolean solution(int n) {\n        return false;\n    }\n}',
        cpp: 'bool solution(int n) {\n    return false;\n}'
      },
      drivers: {
        python: '\nimport random, sys\ndef _ip(n):\n    if n<2: return False\n    if n==2: return True\n    if n%2==0: return False\n    for i in range(3,int(n**0.5)+1,2):\n        if n%i==0: return False\n    return True\ntry:\n    for _ in range(1000):\n        n = random.randint(0, 10000)\n        expected = _ip(n)\n        if bool(solution(n)) != expected:\n            print(f"Failed n={n} expected={expected}"); sys.exit(1)\n    print("All 1000 test cases passed!")\nexcept Exception as e:\n    print(f"Runtime Error: {e}"); sys.exit(1)\n',
        javascript: '\nfunction _ip(n){if(n<2)return false;if(n===2)return true;if(n%2===0)return false;for(let i=3;i<=Math.sqrt(n);i+=2)if(n%i===0)return false;return true;}\ntry{\n  for(let i=0;i<1000;i++){\n    const n=Math.floor(Math.random()*10000);\n    if(!!solution(n)!==_ip(n)){console.log("Failed n="+n);process.exit(1);}\n  }\n  console.log("All 1000 test cases passed!");\n}catch(e){console.log("Runtime Error: "+e.message);process.exit(1);}\n',
        java: '\nclass Runner{static boolean ip(int n){if(n<2)return false;if(n==2)return true;if(n%2==0)return false;for(int i=3;i<=(int)Math.sqrt(n);i+=2)if(n%i==0)return false;return true;}public static void main(String[] a){try{Solution s=new Solution();java.util.Random r=new java.util.Random();for(int t=0;t<1000;t++){int n=r.nextInt(10000);if(s.solution(n)!=ip(n)){System.out.println("Failed n="+n);System.exit(1);}}System.out.println("All 1000 test cases passed!");}catch(Exception e){System.out.println("Runtime Error: "+e.getMessage());System.exit(1);}}}\n',
        cpp: '\n#include<cmath>\n#include<cstdlib>\nbool _ip(int n){if(n<2)return false;if(n==2)return true;if(n%2==0)return false;for(int i=3;i<=(int)sqrt(n);i+=2)if(n%i==0)return false;return true;}\nint main(){for(int t=0;t<1000;t++){int n=rand()%10000;if(solution(n)!=_ip(n)){cout<<"Failed n="<<n<<endl;return 1;}}cout<<"All 1000 test cases passed!"<<endl;return 0;}\n'
      },
      testCases: [{ input: 'n=7', expected: 'True' }, { input: 'n=10', expected: 'False' }, { input: 'n=1', expected: 'False' }],
      explanation: 'Check divisibility up to √n. Specials: n<2 → False, n=2 → True, even n>2 → False.'
    }
  ]
};

const STREAM_CONFIG = {
  bio: {
    label: 'Biology / PCM',
    icon: '🧬',
    iconClass: 'stream-icon-bio',
    cardClass: 'stream-card-bio',
    color: '#10b981',
    gradient: 'linear-gradient(135deg,#10b981,#06b6d4)',
    subjects: [
      { id: 'biology',   label: 'Biology',   icon: '🧬', chipClass: 'chip-bio',  tagClass: 'tag-bio',  qBank: 'biology'  },
      { id: 'physics',   label: 'Physics',   icon: '⚛️', chipClass: 'chip-phy',  tagClass: 'tag-bio',  qBank: 'physics'  },
      { id: 'chemistry', label: 'Chemistry', icon: '🧪', chipClass: 'chip-chem', tagClass: 'tag-bio',  qBank: 'chemistry'},
    ],
    desc: 'MCQ tests for Biology, Physics, & Chemistry. Aligned with high school core sciences.',
    tags: ['Biology', 'Physics', 'Chemistry', 'MCQ'],
  },
  math: {
    label: 'Mathematics',
    icon: '📐',
    iconClass: 'stream-icon-math',
    cardClass: 'stream-card-math',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg,#f59e0b,#ef4444)',
    subjects: [
      { id: 'algebra',      label: 'Algebra & Matrices',    icon: '🧮', chipClass: 'chip-math', tagClass: 'tag-math', qBank: 'algebra' },
      { id: 'calculus',     label: 'Calculus & Analysis',   icon: '📈', chipClass: 'chip-math', tagClass: 'tag-math', qBank: 'calculus' },
      { id: 'trigonometry', label: 'Trigonometry',          icon: '📐', chipClass: 'chip-math', tagClass: 'tag-math', qBank: 'trigonometry' },
      { id: 'statistics',   label: 'Probability & Stats',   icon: '📊', chipClass: 'chip-math', tagClass: 'tag-math', qBank: 'statistics' },
      { id: 'number_theory',label: 'Number Theory & Logic', icon: '🔢', chipClass: 'chip-math', tagClass: 'tag-math', qBank: 'number_theory' },
    ],
    desc: 'Deep dive into Algebra, Calculus, Trigonometry, Statistics & Number Theory with MCQs and problem-solving.',
    tags: ['Calculus', 'Algebra', 'Statistics', 'Trigonometry'],
  },
  cs: {
    label: 'CS / Programming',
    icon: '💻',
    iconClass: 'stream-icon-cs',
    cardClass: 'stream-card-cs',
    color: '#6366f1',
    gradient: 'linear-gradient(135deg,#6366f1,#a855f7)',
    subjects: [
      { id: 'cs_languages_mixed',label: 'Programming Languages',  icon: '🟨', chipClass: 'chip-cs', tagClass: 'tag-cs', qBank: 'cs_languages_mixed' },
      { id: 'data_structures',   label: 'Data Structures MCQ',    icon: '🌳', chipClass: 'chip-cs', tagClass: 'tag-cs', qBank: 'data_structures' },
      { id: 'java_oops',         label: 'Java & OOPs Theory',     icon: '☕', chipClass: 'chip-cs', tagClass: 'tag-cs', qBank: 'java_oops' },
      { id: 'cs_dbms_networks',  label: 'DBMS & Core CS',         icon: '🗄️', chipClass: 'chip-cs', tagClass: 'tag-cs', qBank: 'cs_dbms_networks' },
      { id: 'excel_literacy',    label: 'Excel & Office Suite',   icon: '📊', chipClass: 'chip-cs', tagClass: 'tag-cs', qBank: 'excel_literacy' },
      { id: 'coding_dsa',      label: '🌳 DSA Coding (IDE)',    icon: '🌳', chipClass: 'chip-cs', tagClass: 'tag-cs', qBank: 'coding_dsa' },
      { id: 'coding_dbms',     label: '🗄️ DBMS Coding (IDE)',   icon: '🗄️', chipClass: 'chip-cs', tagClass: 'tag-cs', qBank: 'coding_dbms' },
      { id: 'coding_math',     label: '📐 Math Coding (IDE)',   icon: '📐', chipClass: 'chip-cs', tagClass: 'tag-cs', qBank: 'coding_math' },
      { id: 'coding_practice', label: '💻 Basic Coding (IDE)',  icon: '💻', chipClass: 'chip-cs', tagClass: 'tag-cs', qBank: 'coding_practice' },
    ],
    desc: 'MCQ tests on Programming, CS Core, Excel, and Timed Coding Exam challenges with active IDE interpreter.',
    tags: ['OOPs', 'DSA', 'DBMS', 'Excel', 'Coding Exams'],
  },
};

// ─────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────
const TestPlatformPage = () => {
  const navigate = useNavigate();
  const [selectedStream, setSelectedStream] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [questionCount, setQuestionCount] = useState(3);
  const [timeLimit, setTimeLimit] = useState(15);

  const handleStart = () => {
    if (!selectedStream || !selectedSubject) return;
    const bank = QUESTION_BANK[selectedSubject.qBank] || [];
    const shuffled = [...bank].sort(() => Math.random() - 0.5).slice(0, questionCount);
    sessionStorage.setItem('testSession', JSON.stringify({
      questions: shuffled,
      stream: selectedStream,
      subject: selectedSubject,
      timeLimit: timeLimit * 60,
    }));
    navigate('/test/session');
  };

  const stream = selectedStream ? STREAM_CONFIG[selectedStream] : null;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg,#6366f1,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', boxShadow: '0 0 20px rgba(99,102,241,0.4)' }}>🧪</div>
          <div>
            <div className="page-title">Test Platform</div>
            <div className="page-subtitle">Multi-stream tests for Biology, Mathematics & CS students</div>
          </div>
        </div>
      </div>

      <div className="page-body">
        {/* Step 1 — Select Stream */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem' }}>
            Step 1 — Select Your Stream
          </div>
          <div className="stream-grid">
            {Object.entries(STREAM_CONFIG).map(([key, cfg], idx) => (
              <div key={key}
                className={`stream-card ${cfg.cardClass} anim-fade-in-up delay-${idx + 1}`}
                style={{ outline: selectedStream === key ? `2px solid ${cfg.color}` : 'none', outlineOffset: 2 }}
                onClick={() => { setSelectedStream(key); setSelectedSubject(null); }}>
                <div className={`stream-icon ${cfg.iconClass}`}>{cfg.icon}</div>
                <div className="stream-title">{cfg.label}</div>
                <div className="stream-desc">{cfg.desc}</div>
                <div className="stream-tags">
                  {cfg.tags.map(t => (
                    <span key={t} className={`stream-tag tag-${key === 'bio' ? 'bio' : key === 'math' ? 'math' : 'cs'}`}>{t}</span>
                  ))}
                </div>
                {selectedStream === key && (
                  <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 600, color: cfg.color }}>
                    <span>✓</span> Selected
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step 2 — Select Subject */}
        {stream && (
          <div className="card anim-fade-in-up" style={{ marginBottom: '2rem', borderColor: `${stream.color}33` }}>
            <div className="card-header">
              <span className="card-title">Step 2 — Choose Subject</span>
            </div>
            <div className="card-body">
              <div className="subject-chips">
                {stream.subjects.map(sub => (
                  <button key={sub.id}
                    onClick={() => setSelectedSubject(sub)}
                    className={`subject-chip ${sub.chipClass} ${selectedSubject?.id === sub.id ? 'sel' : ''}`}>
                    {sub.icon} {sub.label}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>
                {selectedSubject
                  ? `✓ ${QUESTION_BANK[selectedSubject.qBank]?.length || 0} questions available in the bank`
                  : 'Select a subject to continue'}
              </div>
            </div>
          </div>
        )}

        {/* Step 3 — Configure Test */}
        {selectedSubject && (
          <div className="card anim-fade-in-up" style={{ marginBottom: '2rem' }}>
            <div className="card-header">
              <span className="card-title">Step 3 — Configure Test</span>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div>
                  <div className="form-label">Number of Questions</div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {[3, 5, 10, 15].map(n => (
                      <button key={n} onClick={() => setQuestionCount(n)}
                        style={{
                          padding: '6px 18px', borderRadius: 8, border: '1px solid',
                          fontFamily: 'inherit', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer',
                          background: questionCount === n ? 'rgba(99,102,241,0.2)' : 'transparent',
                          borderColor: questionCount === n ? 'rgba(99,102,241,0.5)' : 'var(--border)',
                          color: questionCount === n ? '#818cf8' : 'var(--text-muted)',
                        }}>{n}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="form-label">Time Limit (minutes)</div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {[5, 10, 15, 20, 30].map(t => (
                      <button key={t} onClick={() => setTimeLimit(t)}
                        style={{
                          padding: '6px 18px', borderRadius: 8, border: '1px solid',
                          fontFamily: 'inherit', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer',
                          background: timeLimit === t ? 'rgba(99,102,241,0.2)' : 'transparent',
                          borderColor: timeLimit === t ? 'rgba(99,102,241,0.5)' : 'var(--border)',
                          color: timeLimit === t ? '#818cf8' : 'var(--text-muted)',
                        }}>{t}m</button>
                    ))}
                  </div>
                </div>
                <button onClick={handleStart} className="upload-btn" style={{ height: 44, fontSize: '0.95rem', paddingLeft: '2rem', paddingRight: '2rem' }}>
                  🚀 Start Test
                </button>
              </div>

              {/* Summary */}
              <div style={{ marginTop: '1.5rem', padding: '1rem 1.25rem', background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 12, display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                {[
                  { label: 'Stream', value: stream.label, icon: stream.icon },
                  { label: 'Subject', value: selectedSubject.label, icon: selectedSubject.icon },
                  { label: 'Questions', value: questionCount, icon: '📝' },
                  { label: 'Time', value: `${timeLimit} mins`, icon: '⏱️' },
                  { label: 'Per Question', value: `~${Math.round((timeLimit * 60) / questionCount)}s`, icon: '⚡' },
                ].map(item => (
                  <div key={item.label}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 600, marginBottom: '0.2rem' }}>{item.label}</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>{item.icon} {item.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="card anim-fade-in-up delay-3">
          <div className="card-header"><span className="card-title">📌 Instructions</span></div>
          <div className="card-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '1rem' }}>
              {[
                { icon: '⏱️', title: 'Timed Test', desc: 'Each test is timed. The timer starts when you click Start Test.' },
                { icon: '💻', title: '1000 Fuzzing Cases', desc: 'Coding Exams dynamically compile and execute your code against 1000 randomized inputs.' },
                { icon: '📊', title: 'Detailed Score', desc: 'Get a full performance breakdown with explanations at the end.' },
                { icon: '🔄', title: 'Unlimited Retakes', desc: 'Questions are randomized every time — retake as many times as you want.' },
              ].map(tip => (
                <div key={tip.title} style={{ padding: '1rem', background: 'rgba(99,102,241,0.05)', borderRadius: 12, border: '1px solid rgba(99,102,241,0.1)' }}>
                  <div style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>{tip.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text)', marginBottom: '0.25rem' }}>{tip.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{tip.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestPlatformPage;
