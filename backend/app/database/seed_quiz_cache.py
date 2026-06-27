import json
import os

CACHE_FILE = os.path.abspath(os.path.join(os.path.dirname(__file__), "quiz_cache.json"))

cache_data = {
  # --- MCQ DSA - Arrays ---
  "mcq:dsa - arrays:medium": [
    {
      "id": 1,
      "question": "What is the time complexity of accessing an element in an array by index?",
      "options": ["A) O(1)", "B) O(N)", "C) O(log N)", "D) O(N log N)"],
      "correct_answer": "A",
      "explanation": "Arrays support constant time random access using memory offset calculation."
    },
    {
      "id": 2,
      "question": "Which of the following is a disadvantage of arrays?",
      "options": ["A) Constant time element access", "B) Dynamic size adjustment", "C) Fixed size upon initialization", "D) High cache locality"],
      "correct_answer": "C",
      "explanation": "Standard arrays have a fixed size allocated in contiguous memory at initialization."
    },
    {
      "id": 3,
      "question": "What happens if you insert an element at the beginning of an array of size N?",
      "options": ["A) Requires O(1) time", "B) Requires O(N) shift operations", "C) Does not shift other elements", "D) Fails with overflow error"],
      "correct_answer": "B",
      "explanation": "All N existing elements must shift right to make space at index 0."
    },
    {
      "id": 4,
      "question": "What does a 2D array typically represent?",
      "options": ["A) A line of values", "B) A binary search tree", "C) A table or matrix structure", "D) A linear stack"],
      "correct_answer": "C",
      "explanation": "A 2D array represents rows and columns, like a grid or matrix."
    },
    {
      "id": 5,
      "question": "Which sorting algorithm performs in-place sorting and has O(N log N) worst-case time complexity?",
      "options": ["A) Bubble Sort", "B) Quick Sort", "C) Merge Sort", "D) Heap Sort"],
      "correct_answer": "D",
      "explanation": "Heap Sort is in-place and guarantees O(N log N) in all cases."
    }
  ],

  # --- MCQ DSA - Linked Lists ---
  "mcq:dsa - linked lists:medium": [
    {
      "id": 1,
      "question": "What is the time complexity to insert a node at the head of a singly linked list?",
      "options": ["A) O(1)", "B) O(N)", "C) O(log N)", "D) O(N log N)"],
      "correct_answer": "A",
      "explanation": "Only pointer updates at the head are needed, which takes constant time."
    },
    {
      "id": 2,
      "question": "In a doubly linked list, each node contains links to which nodes?",
      "options": ["A) Only next node", "B) Next and previous nodes", "C) Parent and child nodes", "D) Head and tail nodes"],
      "correct_answer": "B",
      "explanation": "Doubly linked list nodes store both next and previous pointers."
    },
    {
      "id": 3,
      "question": "Which of the following is a key advantage of linked lists over arrays?",
      "options": ["A) Constant-time random access", "B) Lower memory usage per element", "C) Dynamic size with easy insertion/deletion", "D) Better cache locality"],
      "correct_answer": "C",
      "explanation": "Linked lists can grow/shrink dynamically without copying elements."
    },
    {
      "id": 4,
      "question": "What is a circular linked list?",
      "options": ["A) A list containing cycle bugs", "B) A list where the tail node points to the head node", "C) A list representing a wheel", "D) An array-backed list"],
      "correct_answer": "B",
      "explanation": "In a circular linked list, the next pointer of the last node points back to the first node."
    },
    {
      "id": 5,
      "question": "What is the best way to detect a cycle in a linked list?",
      "options": ["A) Binary search", "B) Floyd's Cycle-Finding Algorithm (Two Pointers)", "C) Recalculating the length", "D) Sorting the list pointers"],
      "correct_answer": "B",
      "explanation": "Floyd's tortoise and hare algorithm detects cycles in O(N) time and O(1) space."
    }
  ],

  # --- MCQ DBMS ---
  "mcq:dbms - sql queries:medium": [
    {
      "id": 1,
      "question": "Which SQL statement is used to remove duplicate rows from the query output?",
      "options": ["A) UNIQUE", "B) DISTINCT", "C) SINGLE", "D) GROUP BY UNIQUE"],
      "correct_answer": "B",
      "explanation": "The DISTINCT keyword filters out duplicates in SQL SELECT queries."
    },
    {
      "id": 2,
      "question": "What is the default join type in SQL when using the JOIN keyword?",
      "options": ["A) LEFT JOIN", "B) RIGHT JOIN", "C) INNER JOIN", "D) FULL JOIN"],
      "correct_answer": "C",
      "explanation": "A plain JOIN clause defaults to an INNER JOIN."
    },
    {
      "id": 3,
      "question": "Which clause is used to filter group results after grouping with GROUP BY?",
      "options": ["A) WHERE", "B) HAVING", "C) FILTER", "D) SELECT"],
      "correct_answer": "B",
      "explanation": "HAVING filters aggregated query results, whereas WHERE filters individual rows before grouping."
    }
  ],

  # --- MCQ OS ---
  "mcq:os - process management:medium": [
    {
      "id": 1,
      "question": "What is a deadlock in Operating Systems?",
      "options": ["A) A system crash due to a hardware fault", "B) A state where processes are blocked waiting for each other's resources", "C) An infinite loop in a process execution", "D) A thread termination due to segmentation fault"],
      "correct_answer": "B",
      "explanation": "Deadlock occurs when circular dependency of locked resources prevents progress."
    },
    {
      "id": 2,
      "question": "What is context switching?",
      "options": ["A) Moving files between folders", "B) Storing CPU register states to switch CPU execution to another process", "C) Modifying virtual memory page size", "D) Changing directory in shell command prompt"],
      "correct_answer": "B",
      "explanation": "Saving CPU state of active process and loading saved state of another process to resume execution."
    }
  ],

  # --- Coding DSA - Arrays ---
  "coding:dsa - arrays:medium": [
    {
      "id": 1,
      "title": "Two Sum",
      "description": "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.",
      "examples": [{"input": "nums = [2,7,11,15], target = 9", "output": "[0,1]"}],
      "constraints": "2 <= nums.length <= 10^4",
      "starter_code": {
        "python": "def solution(nums, target):\n    # Write python code here\n    pass"
      },
      "solution": {
        "python": "def solution(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        diff = target - num\n        if diff in seen:\n            return [seen[diff], i]\n        seen[num] = i\n    return []"
      },
      "time_complexity": "O(N)",
      "space_complexity": "O(N)"
    },
    {
      "id": 2,
      "title": "Maximum Subarray Sum (Kadane's Algorithm)",
      "description": "Given an integer array `nums`, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.",
      "examples": [{"input": "nums = [-2,1,-3,4,-1,2,1,-5,4]", "output": "6"}],
      "constraints": "1 <= nums.length <= 10^5",
      "starter_code": {
        "python": "def solution(nums):\n    # Write python code here\n    pass"
      },
      "solution": {
        "python": "def solution(nums):\n    max_so_far = nums[0]\n    curr_max = nums[0]\n    for x in nums[1:]:\n        curr_max = max(x, curr_max + x)\n        max_so_far = max(max_so_far, curr_max)\n    return max_so_far"
      },
      "time_complexity": "O(N)",
      "space_complexity": "O(1)"
    }
  ],

  # --- Math Calculus ---
  "math:calculus:medium": [
    {
      "id": 1,
      "type": "problem",
      "question": "Find the derivative of f(x) = 3x^2 + 5x - 7 with respect to x.",
      "hint": "Use the power rule: d/dx(x^n) = n*x^(n-1).",
      "solution": "Applying the power rule to each term:\nd/dx(3x^2) = 6x\nd/dx(5x) = 5\nd/dx(-7) = 0\nSumming these up gives 6x + 5.",
      "answer": "6x + 5"
    },
    {
      "id": 2,
      "type": "problem",
      "question": "Evaluate the definite integral of 2x from x=1 to x=3.",
      "hint": "The antiderivative of 2x is x^2. Evaluate F(3) - F(1).",
      "solution": "Find antiderivative F(x) = x^2.\nEvaluate at boundaries: F(3) = 9, F(1) = 1.\nSubtract: 9 - 1 = 8.",
      "answer": "8"
    }
  ],

  # --- Physics Mechanics ---
  "physics:mechanics:medium": [
    {
      "id": 1,
      "type": "problem",
      "question": "A block of mass 5 kg is accelerated by a net force of 20 N. What is the acceleration of the block?",
      "hint": "Use Newton's Second Law: F = m * a.",
      "solution": "Rearrange Newton's formula: a = F / m.\nSubstitute the values: a = 20 N / 5 kg = 4 m/s^2.",
      "answer": "4 m/s^2"
    }
  ]
}

with open(CACHE_FILE, "w") as f:
    json.dump(cache_data, f, indent=2)

print("Pre-seeded quiz cache successfully saved to:", CACHE_FILE)
