"use strict";
const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.

Each of the above folders should contain fairly comprehensive README files; please read them. If something is missing, or not working, please add it to the README!

Some less important folders:

1. \`release\`: this is a collection of scripts and guides for releasing various things.
2. \`infra\`: infrastructure definitions for the on-prem deployment.
3. \`third_party\`: where we keep our vendored third party dependencies.

## Miscellaneous things that may or may not be useful

##### Where to find rust-proto definitions

They are in a file called \`aiserver.v1.rs\`. It might not be clear where that file is. Run \`rg --files --no-ignore bazel-out | rg aiserver.v1.rs\` to find the file.

## Releasing

Within \`vscode/\`:

- Bump the version
- Then:

\`\`\`
git checkout build-todesktop
git merge main
git push origin build-todesktop
\`\`\`

- Wait for 14 minutes for gulp and ~30 minutes for todesktop
- Go to todesktop.com, test the build locally and hit release
`;
let currentContainer = null;
// State tracking for parsing
let inInlineCode = false;
let inCodeBlock = false;
let backtickBuffer = '';
let currentElement = null;
// Do not edit this method
function runStream() {
    currentContainer = document.getElementById('markdownContainer');
    // this randomly split the markdown into tokens between 2 and 20 characters long
    // simulates the behavior of an ml model thats giving you weirdly chunked tokens
    const tokens = [];
    let remainingMarkdown = blogpostMarkdown;
    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        const token = remainingMarkdown.slice(0, tokenLength);
        tokens.push(token);
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }
    const toCancel = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        }
        else {
            clearInterval(toCancel);
        }
    }, 20);
}
/*
Please edit the addToken method to support at least inline codeblocks and codeblocks. Feel free to add any other methods you need.
This starter code does token streaming with no styling right now. Your job is to write the parsing logic to make the styling work.

Note: don't be afraid of using globals for state. For this challenge, speed is preferred over cleanliness.
 */
function addToken(token) {
    if (!currentContainer)
        return;
    let i = 0;
    while (i < token.length) {
        const char = token[i];
        backtickBuffer += char;
        // Check for triple backticks
        if (backtickBuffer.length >= 3) {
            const last3 = backtickBuffer.slice(-3);
            if (last3 === '```') {
                inCodeBlock = !inCodeBlock;
                backtickBuffer = backtickBuffer.slice(0, -3);
                // Flush any remaining buffer before switching
                if (backtickBuffer.length > 0) {
                    flushBuffer();
                }
                // Create appropriate element for code block delimiter
                const delimiter = document.createElement('span');
                delimiter.style.color = 'green';
                delimiter.innerText = '```';
                currentContainer.appendChild(delimiter);
                backtickBuffer = '';
                currentElement = null;
                i++;
                continue;
            }
        }
        // Check for single backtick (inline code)
        if (char === '`' && !inCodeBlock) {
            // Flush buffer before backtick
            if (backtickBuffer.length > 1) {
                const beforeBacktick = backtickBuffer.slice(0, -1);
                if (beforeBacktick.length > 0) {
                    flushBuffer(beforeBacktick);
                    backtickBuffer = '';
                }
            }
            else {
                backtickBuffer = '';
            }
            inInlineCode = !inInlineCode;
            // Create span for the backtick
            const backtick = document.createElement('span');
            backtick.style.color = 'red';
            backtick.innerText = '`';
            currentContainer.appendChild(backtick);
            currentElement = null;
            i++;
            continue;
        }
        // Handle normal characters
        if (backtickBuffer.length >= 1 && !inInlineCode && !inCodeBlock && char !== '`') {
            if (currentElement && !currentElement.style.backgroundColor && !currentElement.style.color) {
                // Add to existing normal text span
                currentElement.innerText += char;
                backtickBuffer = '';
            }
            else {
                if (backtickBuffer.length > 0) {
                    flushBuffer();
                }
                currentElement = document.createElement('span');
                if (inCodeBlock) {
                    currentElement.style.backgroundColor = 'lightgray';
                    currentElement.style.fontFamily = 'monospace';
                }
                else if (inInlineCode) {
                    currentElement.style.color = 'blue';
                    currentElement.style.backgroundColor = 'lightyellow';
                }
                currentElement.innerText = char;
                currentContainer.appendChild(currentElement);
                backtickBuffer = '';
            }
        }
        else if ((inCodeBlock || inInlineCode) && backtickBuffer.length >= 1) {
            // We're in code or inline code, accumulate characters
            if (!currentElement || (currentElement.style.backgroundColor !== 'lightgray' && currentElement.style.color !== 'blue')) {
                flushBuffer('');
                currentElement = document.createElement('span');
                if (inCodeBlock) {
                    currentElement.style.backgroundColor = 'lightgray';
                    currentElement.style.fontFamily = 'monospace';
                }
                else if (inInlineCode) {
                    currentElement.style.color = 'blue';
                    currentElement.style.backgroundColor = 'lightyellow';
                }
                currentElement.innerText = char;
                currentContainer.appendChild(currentElement);
                backtickBuffer = '';
            }
            else {
                currentElement.innerText += char;
                backtickBuffer = '';
            }
        }
        i++;
    }
}
function flushBuffer(override) {
    if (backtickBuffer.length > 0 || override !== undefined) {
        const text = override !== undefined ? override : backtickBuffer;
        if (text.length === 0)
            return;
        if (!currentElement) {
            currentElement = document.createElement('span');
            if (inCodeBlock) {
                currentElement.style.backgroundColor = 'lightgray';
                currentElement.style.fontFamily = 'monospace';
            }
            else if (inInlineCode) {
                currentElement.style.color = 'blue';
                currentElement.style.backgroundColor = 'lightyellow';
            }
            currentElement.innerText = text;
            currentContainer.appendChild(currentElement);
        }
        else {
            currentElement.innerText += text;
        }
        backtickBuffer = '';
    }
}
//# sourceMappingURL=MarkdownParser.js.map