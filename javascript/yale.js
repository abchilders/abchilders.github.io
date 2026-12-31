// 1 = level, 2 = rising, 3 = falling
const TONE_UTF_CODES = 
{
    "1": "\u0304",
    "2": "\u0301",
    "3": "\u0300",
    "-": "\u0304",
    "/": "\u0301",
    "\\": "\u0300"
}

const TONE_CHARS = Object.keys(TONE_UTF_CODES); 
let prev_contents = ""; 
let last_tone = null;

window.onload =
    function()
    {
        let input_box = document.getElementById("text_input");
        input_box.oninput = checkToneNeeded;
		prev_contents = input_box.value; 
    };

// Place the mark after the first vowel in the current run of letters.
// Keep the original position for syllables without a vowel, such as "m".
function tonePosition(text, start) {
    // In "Ne2ihho2u", the i still belongs to the already marked vowel group.
    // Skip that group's tail if there is another vowel to mark.
    if (start > 0 && Object.values(TONE_UTF_CODES).includes(text[start - 1])) {
        let tail = start;
        while (tail < text.length && /[aeiou]/i.test(text[tail])) {
            tail++;
        }
        if (/[aeiou]/i.test(text.slice(tail))) {
            start = tail;
        }
    }

    let position = text.length;
    for (let i = text.length - 1; i >= start && /[a-z]/i.test(text[i]); i--) {
        if (/[aeiou]/i.test(text[i])) {
            position = i + 1;
        }
    }
    return position;
}

// checks if a tone mark needs to be added and adds it if so 
function checkToneNeeded() {
    // get textarea DOM object
    let element = document.getElementById("text_input");
    let contents = element.value; 
    const entered_char_index = findDiffCharIndex(contents, prev_contents);

    // A tone key also separates consecutive syllables, as in "Neih2hou2".
    // Discard that boundary if the user edits earlier in the text.
    if (last_tone && entered_char_index < last_tone.end) {
        last_tone = null;
    }

    // only need to check for entered tone character if a character was entered,
    // not deleted
    if(contents.length > prev_contents.length) {
        // save cursor position 
        let caret_position = element.selectionStart;

        const entered_char = contents[entered_char_index];

        if (TONE_CHARS.includes(entered_char)) {
            const mark = TONE_UTF_CODES[entered_char];
            // A second press escapes the mark, even if it moved away from the caret.
            const repeated = last_tone && last_tone.end === entered_char_index;
            const mark_index = repeated ? last_tone.index : entered_char_index - 1;
            if (contents[mark_index] === mark) {
                element.value = contents.slice(0, mark_index) + contents.slice(mark_index + 1);
                caret_position--;
                // Remember where to restore the mark on a third press.
                last_tone = { index: mark_index, end: entered_char_index };
            } else {
                // A third press keeps the literal character as well as the tone.
                const escaped = contents[entered_char_index - 1] === entered_char;
                const before = contents.slice(0, escaped ? entered_char_index - 1 : entered_char_index);
                const index = escaped && repeated ? mark_index
                    : tonePosition(before, last_tone ? last_tone.end : 0);
                element.value = before.slice(0, index) + mark + before.slice(index)
                    + contents.slice(escaped ? entered_char_index : entered_char_index + 1);
                last_tone = escaped ? null : { index, end: entered_char_index + 1 };
            }
            element.setSelectionRange(caret_position, caret_position);
        }
    }

    prev_contents = element.value; 
    return; 
}

// takes two strings as input 
// returns the index of the first character that is different between the two in
// the LONGER string; returns -1 if both strings are exactly the same 
function findDiffCharIndex(str1, str2) {
	if(str1 === str2) {
		return -1; 
	}

    let index = 0; 

    // compare character-by-character for the length of the shorter string until 
    // we find one that differs
    while(index < Math.min(str1.length, str2.length)) {
        if(str1[index] !== str2[index]) {
            return index; 
        }

        index++; 
    }

    // if we get here, the strings are different, but one must be longer than 
    // the other. so the next character in the longer string is the differing 
    // one 
    return index; 
}