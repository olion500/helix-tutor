import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, BookOpen, Code, Check } from 'lucide-react';
import HelixEditor from './HelixEditor.jsx';

const CHAPTERS = [
  {
    id: 1,
    title: 'Basic Cursor Movement & Exiting',
    sections: [
      {
        title: '1.1 Basic Cursor Movement',
        instruction: `Use h, j, k, l keys to move:
• h - left
• j - down
• k - up
• l - right

Arrow keys also work, but hjkl is faster!`,
        task: 'Move around the playground using hjkl keys',
        playground: `Welcome to Helix!
Try moving the cursor around.
Use h to go left, l to go right.
Use j to go down, k to go up.`,
        objective: 'Practice cursor movement'
      },
      {
        title: '1.2 Exiting Helix',
        instruction: `To exit Helix:
1. Type : to enter Command mode
2. Type q or quit and press Enter

To force quit without saving:
• Type :q! or :quit!

Press Escape to cancel Command mode.`,
        task: 'Remember these commands (no practice needed)',
        playground: `Commands to remember:
:q - quit (fails if unsaved changes)
:q! - force quit (discard changes)
ESC - cancel command mode`,
        objective: 'Learn exit commands'
      },
      {
        title: '1.3 Deletion',
        instruction: `Type d to delete the character under the cursor.

Steps:
1. Move cursor to extra character
2. Press d to delete it`,
        task: 'Delete extra characters from the sentence',
        playground: `This sentence has exxtra charactters.`,
        solution: `This sentence has extra characters.`,
        objective: "Delete the extra 'x' and 't'"
      },
      {
        title: '1.4 Insert Mode',
        instruction: `Type i to enter Insert mode.

Steps:
1. Move cursor to where text is needed
2. Press i to enter Insert mode
3. Type the missing text
4. Press Escape to return to Normal mode

The status bar shows your mode (NOR/INS).`,
        task: 'Add missing text to complete the sentence',
        playground: `This sentence is some text.`,
        solution: `This sentence is missing some text.`,
        objective: "Insert 'missing' between 'is' and 'some'"
      },
      {
        title: '1.5 Saving a File',
        instruction: `To save a file:
• Type :w or :write and press Enter

To save and exit:
• Type :wq or :write-quit

A [+] in the status bar means unsaved changes.`,
        task: 'Remember these commands (no practice needed)',
        playground: `Save commands:
:w - write (save) file
:wq - write and quit
:w filename - save as filename`,
        objective: 'Learn save commands'
      }
    ]
  },
  {
    id: 2,
    title: 'Insert Commands & Opening Lines',
    sections: [
      {
        title: '2.1 More Insert Commands',
        instruction: `Different ways to enter Insert mode:
• i - insert before cursor
• a - append after cursor
• I - insert at start of line
• A - append at end of line`,
        task: 'Use A to add text at the end',
        playground: `This sentence is missing`,
        solution: `This sentence is missing some text.`,
        objective: "Use A to append ' some text.'"
      },
      {
        title: '2.2 Opening Lines',
        instruction: `Create new lines:
• o - open line below cursor
• O - open line above cursor

Both enter Insert mode automatically.`,
        task: 'Use o to add a line below with your answer',
        playground: `What is the best editor?`,
        objective: "Press o and type 'Helix!'"
      }
    ]
  },
  {
    id: 3,
    title: 'Motions & Selections',
    sections: [
      {
        title: '3.1 Word Motion',
        instruction: `Type w to select forward to next word.

The d key deletes all selected text.

Steps:
1. Move to start of word to delete
2. Type w to select the word
3. Type d to delete selection`,
        task: 'Delete extra words',
        playground: `This sentence has extra extra words in it.`,
        solution: `This sentence has extra words in it.`,
        objective: "Delete one 'extra'"
      },
      {
        title: '3.2 More Motions',
        instruction: `Motion commands:
• w - forward to next word start
• e - forward to word end
• b - backward to word start

Combine e and b to select a full word.`,
        task: 'Practice selecting words with e and b',
        playground: `The Middle Kingdom.`,
        objective: "Select 'Middle' using b and e"
      },
      {
        title: '3.3 WORDS vs words',
        instruction: `Capital letters = WORD motions:
• W, E, B - move by WORDS
• WORDS are separated only by whitespace
• words can be separated by punctuation

Example: 'one-of-a-kind' is 7 w's but 1 W.`,
        task: 'Try both w and W to see the difference',
        playground: `Helix is a one-of-a-kind "modal" text editor`,
        objective: 'Understand WORD vs word'
      },
      {
        title: '3.4 Change Command',
        instruction: `Type c to change (delete + insert):

c = delete selection + enter Insert mode

This is a shortcut for di.`,
        task: 'Use c to change incorrect words',
        playground: `This sentence has wrong words in it.`,
        solution: `This sentence has correct words in it.`,
        objective: "Change 'wrong' to 'correct'"
      },
      {
        title: '3.5 Counts with Motions',
        instruction: `Add numbers before motions:
• 2w - move 2 words forward
• 3e - move to 3rd word end
• 2b - move 2 words backward`,
        task: 'Practice counting with motions',
        playground: `This is just a line with words you can move around in.`,
        objective: 'Try 2w, 3e, 2b'
      },
      {
        title: '3.6 Select / Extend Mode',
        instruction: `Type v to enter Select mode.
Type v again or Escape to exit.

In Select mode, movements extend the selection instead of replacing it.`,
        task: 'Use v to select multiple words',
        playground: `Remove the bad words from this line.`,
        solution: `Remove the words from this line.`,
        objective: "Select and delete 'bad '"
      },
      {
        title: '3.7 Selecting Lines',
        instruction: `Type x to select whole line.
Type x again to extend to next line.

Combine with counts: 2x selects 2 lines.`,
        task: 'Select and delete specific lines',
        playground: `1) Keep this line
2) Delete this line
3) Keep this line too`,
        solution: `1) Keep this line
3) Keep this line too`,
        objective: 'Delete line 2'
      },
      {
        title: '3.8 Collapsing Selections',
        instruction: `Type ; to collapse selection to cursor.

Use this to deselect without moving.

Alt-; flips selection direction.`,
        task: 'Practice selecting and collapsing',
        playground: `Select words here and practice collapsing with semicolon.`,
        objective: 'Use ; after selecting text'
      }
    ]
  }
];

const HelixTutorial = () => {
  const [currentChapter, setCurrentChapter] = useState(0);
  const [currentSection, setCurrentSection] = useState(0);
  const [playgroundText, setPlaygroundText] = useState('');
  const [completedSections, setCompletedSections] = useState({});
  const [mode, setMode] = useState('NORMAL');

  const section = CHAPTERS[currentChapter]?.sections[currentSection];

  useEffect(() => {
    const saved = localStorage.getItem('helix-tutor-progress');
    if (saved) {
      setCompletedSections(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (section) {
      setPlaygroundText(section.playground);
      setMode('NORMAL');
    }
  }, [section]);

  const saveProgress = useCallback(
    (chapterIdx, sectionIdx) => {
      const key = `${chapterIdx}-${sectionIdx}`;
      const updated = { ...completedSections, [key]: true };
      setCompletedSections(updated);
      localStorage.setItem('helix-tutor-progress', JSON.stringify(updated));
    },
    [completedSections]
  );

  const markComplete = () => {
    saveProgress(currentChapter, currentSection);
  };

  const nextSection = () => {
    if (currentSection < CHAPTERS[currentChapter].sections.length - 1) {
      setCurrentSection((prev) => prev + 1);
    } else if (currentChapter < CHAPTERS.length - 1) {
      setCurrentChapter((prev) => prev + 1);
      setCurrentSection(0);
    }
  };

  const prevSection = () => {
    if (currentSection > 0) {
      setCurrentSection((prev) => prev - 1);
    } else if (currentChapter > 0) {
      setCurrentChapter((prev) => prev - 1);
      const previousChapterSections = CHAPTERS[currentChapter - 1].sections.length;
      setCurrentSection(previousChapterSections - 1);
    }
  };

  const isSectionCompleted = (chapterIdx, sectionIdx) => {
    return completedSections[`${chapterIdx}-${sectionIdx}`] || false;
  };

  const progress = useMemo(() => {
    const total = CHAPTERS.reduce((sum, ch) => sum + ch.sections.length, 0);
    const completed = Object.keys(completedSections).length;
    return Math.round((completed / total) * 100);
  }, [completedSections]);

  const handleEditorChange = (value) => {
    setPlaygroundText(value);
  };

  const handleModeChange = (nextMode) => {
    if (nextMode) {
      setMode(nextMode);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-gray-100">
      <header className="bg-black/30 backdrop-blur-sm border-b border-purple-500/30 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Code className="w-8 h-8 text-purple-400" />
              <div>
                <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                  Helix Editor Tutorial
                </h1>
                <p className="text-sm text-gray-400">A post-modern modal text editor</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-400">Overall Progress</div>
              <div className="text-2xl font-bold text-purple-400">{progress}%</div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-black/40 backdrop-blur-sm rounded-lg border border-purple-500/30 p-4 sticky top-24">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-400" />
                Chapters
              </h2>
              <div className="space-y-2 max-h-[calc(100vh-200px)] overflow-y-auto">
                {CHAPTERS.map((chapter, chIdx) => (
                  <div key={chapter.id} className="space-y-1">
                    <button
                      onClick={() => {
                        setCurrentChapter(chIdx);
                        setCurrentSection(0);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                        currentChapter === chIdx
                          ? 'bg-purple-600/50 text-white'
                          : 'hover:bg-purple-500/20 text-gray-300'
                      }`}
                    >
                      <div className="font-medium">
                        {chapter.id}. {chapter.title}
                      </div>
                    </button>
                    {currentChapter === chIdx && (
                      <div className="ml-4 space-y-1">
                        {chapter.sections.map((sec, secIdx) => (
                          <button
                            key={secIdx}
                            onClick={() => setCurrentSection(secIdx)}
                            className={`w-full text-left px-3 py-1.5 rounded text-sm transition-colors flex items-center gap-2 ${
                              currentSection === secIdx
                                ? 'bg-purple-500/30 text-white'
                                : 'hover:bg-purple-500/10 text-gray-400'
                            }`}
                          >
                            {isSectionCompleted(chIdx, secIdx) && (
                              <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                            )}
                            <span className="truncate">{sec.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {section && (
              <>
                <div className="bg-black/40 backdrop-blur-sm rounded-lg border border-purple-500/30 p-6">
                  <h2 className="text-2xl font-bold mb-2 text-purple-300">{section.title}</h2>
                  <div className="mb-4">
                    <div className="text-sm text-purple-400 font-semibold mb-2">Instructions:</div>
                    <div className="text-gray-300 whitespace-pre-line font-mono text-sm leading-relaxed">
                      {section.instruction}
                    </div>
                  </div>
                  <div className="bg-purple-900/20 border border-purple-500/30 rounded p-3">
                    <div className="text-sm text-purple-300 font-semibold mb-1">Objective:</div>
                    <div className="text-gray-300">{section.objective}</div>
                  </div>
                </div>

                <div className="bg-black/40 backdrop-blur-sm rounded-lg border border-purple-500/30 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-purple-300">Playground</h3>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded text-sm font-mono ${
                          mode === 'INSERT' ? 'bg-green-600/50' : 'bg-purple-600/50'
                        }`}
                      >
                        {mode === 'INSERT' ? 'INS' : 'NOR'}
                      </span>
                      <button
                        onClick={markComplete}
                        className="px-4 py-1 bg-green-600/50 hover:bg-green-600/70 rounded text-sm transition-colors flex items-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Mark Complete
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400 mb-2">
                    Practice Helix-style motions powered by CodeMirror.
                  </div>
                  <div className="bg-slate-950 border border-purple-500/30 rounded-lg p-4 font-mono text-sm">
                    <HelixEditor
                      value={playgroundText}
                      initialDoc={section.playground}
                      onChange={handleEditorChange}
                      onModeChange={handleModeChange}
                      onSelectionChange={() => {}}
                    />
                  </div>
                  {section.solution && (
                    <div className="mt-4">
                      <div className="text-sm text-purple-400 font-semibold mb-2">Solution:</div>
                      <div className="bg-slate-950 border border-green-500/30 rounded p-3 font-mono text-sm text-gray-300">
                        {section.solution}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center">
                  <button
                    onClick={prevSection}
                    disabled={currentChapter === 0 && currentSection === 0}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600/50 hover:bg-purple-600/70 disabled:bg-gray-600/30 disabled:cursor-not-allowed rounded transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    Previous
                  </button>
                  <div className="text-sm text-gray-400">
                    Chapter {currentChapter + 1} / Section {currentSection + 1}
                  </div>
                  <button
                    onClick={nextSection}
                    disabled={
                      currentChapter === CHAPTERS.length - 1 &&
                      currentSection === CHAPTERS[currentChapter].sections.length - 1
                    }
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600/50 hover:bg-purple-600/70 disabled:bg-gray-600/30 disabled:cursor-not-allowed rounded transition-colors"
                  >
                    Next
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelixTutorial;
