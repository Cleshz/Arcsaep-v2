<script lang="ts">
    import { onMount } from 'svelte';
    let editor: any;
    let monaco: any; 
    let output: string = '';
    let selectedLanguage: string = 'javascript';
    const languages = ['javascript', 'python', 'c', 'java'];
  
    onMount(async () => {
      if (typeof window !== 'undefined') {
        // Import the Monaco Editor
        monaco = await import('monaco-editor');
  
        // Register languages
        await Promise.all([
          monaco.languages.register({ id: 'python' }),
          monaco.languages.register({ id: 'c' }),
          monaco.languages.register({ id: 'java' }),
          monaco.languages.register({ id: 'javascript' })
        ]);
  
        // Set up configurations for each language
        setupLanguageConfigurations();
        setupCompletionItems();
  
        // Create the editor instance
        editor = monaco.editor.create(document.getElementById('editor-container')!, {
          value: '', // Start with an empty editor
          language: selectedLanguage,
          theme: 'vs-dark',
          automaticLayout: true,
        });
  
        window.addEventListener('resize', () => editor.layout());
      }
    });
  
    function setupLanguageConfigurations() {
      // Configuration for Python
      monaco.languages.setLanguageConfiguration('python', {
        comments: {
          lineComment: '#',
          blockComment: ['"""', '"""'],
        },
        // Other configurations can go here
      });
  
      // Configuration for C
      monaco.languages.setLanguageConfiguration('c', {
        comments: {
          lineComment: '//',
          blockComment: ['/*', '*/'],
        },
      });
  
      // Configuration for Java
      monaco.languages.setLanguageConfiguration('java', {
        comments: {
          lineComment: '//',
          blockComment: ['/*', '*/'],
        },
      });
  
      // Configuration for JavaScript
      monaco.languages.setLanguageConfiguration('javascript', {
        comments: {
          lineComment: '//',
          blockComment: ['/*', '*/'],
        },
      });
    }
  
    function setupCompletionItems() {
      // JavaScript completions
      monaco.languages.registerCompletionItemProvider('javascript', {
        provideCompletionItems: () => {
          return [
            { label: 'console.log', kind: monaco.languages.CompletionItemKind.Function, insertText: 'console.log(${1:object});', documentation: 'Log output to console' },
            { label: 'let', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'let ' },
            { label: 'const', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'const ' },
            { label: 'var', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'var ' },
          ];
        }
      });
  
      // Python completions
      monaco.languages.registerCompletionItemProvider('python', {
        provideCompletionItems: () => {
          return [
            { label: 'print', kind: monaco.languages.CompletionItemKind.Function, insertText: 'print(${1:value})', documentation: 'Print to console' },
            { label: 'def', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'def ${1:function_name}(${2:args}):\n\t${0:pass}' },
            { label: 'if', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'if ${1:condition}:\n\t${0:pass}' },
          ];
        }
      });
  
      // C completions
      monaco.languages.registerCompletionItemProvider('c', {
        provideCompletionItems: () => {
          return [
            { label: 'printf', kind: monaco.languages.CompletionItemKind.Function, insertText: 'printf("${1:string}");', documentation: 'Print formatted output' },
            { label: 'int', kind: monaco.languages.CompletionItemKind.Type, insertText: 'int ' },
            { label: 'float', kind: monaco.languages.CompletionItemKind.Type, insertText: 'float ' },
          ];
        }
      });
  
      // Java completions
      monaco.languages.registerCompletionItemProvider('java', {
        provideCompletionItems: () => {
          return [
            { label: 'System.out.println', kind: monaco.languages.CompletionItemKind.Function, insertText: 'System.out.println("${1:object}");', documentation: 'Print to console' },
            { label: 'public', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'public ' },
            { label: 'private', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'private ' },
          ];
        }
      });
    }
  
    function runCode() {
      const code = editor.getValue();
      output = `Language: ${selectedLanguage}\n\nCode:\n${code}`;
    }
  
    function updateLanguage(event: Event) {
      const selectElement = event.target as HTMLSelectElement;
      selectedLanguage = selectElement.value;
      const newModel = monaco.editor.createModel(editor.getValue(), selectedLanguage);
      editor.setModel(newModel);
    }
  </script>
  
  <style>
    .container {
      display: flex;
      padding: 0;
      margin: 0;
    }
  
    #editor-container {
      height: 600px;
      width: 100%;
    }
  
    .output-container {
      padding: 1rem;
      background-color: #4d4c4c;
      height: 600px;
      overflow: auto;
      color: white;
      margin-top: 40px;
      margin-right: 15px;
    }
  
    button {
      margin-top: 1rem;
      background-color: #1d4ed8;
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 0.25rem;
    }
  </style>
  
  <div class="flex flex-row">
    <div class="w-1/2 p-4">
      <select on:change={updateLanguage} class="border rounded">
        {#each languages as lang}
          <option value={lang} selected={lang === selectedLanguage}>{lang.toUpperCase()}</option>
        {/each}
      </select>
      <div id="editor-container"></div>
      <button on:click={runCode} class="mt-4">
        Run Code
      </button>
    </div>
    <div class="w-1/2 output-container">
      <h2 class="font-bold">Output</h2>
      <pre>{output}</pre>
    </div>
  </div>
  