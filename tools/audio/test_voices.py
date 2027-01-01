"""Offline speech migration checks. Run with the audio environment's Python."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import voices


class SpeechBank(unittest.TestCase):
    def setUp(self):
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.takes = Path(scratch.name) / 'takes'
        self.out = Path(scratch.name) / 'public/sound/voice'
        self.takes.mkdir()
        self.out.mkdir(parents=True)
        self.enterContext(patch.multiple(voices, TAKES=self.takes, OUT=self.out))
        self.bank = self.out / 'index.json'
        self.bank.write_text(json.dumps({'lines': {'a': [['one', 1, 'child']]}, 'barks': {}}))
        # A corrupt released file must never be used as an encoder input.
        self.old = self.out / 'one.mp3'
        self.old.write_bytes(b'old release')
        clip = dict(file='one', who='child', text='Over here.')
        self.script = dict(cast={'child': [None, None, 'high', 1.2]},
                           lines=[dict(id=k, key=k, clips=[clip]) for k in ('a', 'b')],
                           barks=[dict(clip, file='cry', event='meet')])

    def test_missing_original_leaves_previous_release_intact(self):
        with self.assertRaisesRegex(RuntimeError, 'original takes missing'):
            voices.build(self.script)
        self.assertTrue(self.old.exists())
        self.assertNotIn('ext', json.loads(self.bank.read_text()))

    def test_conversion_uses_original_once_and_keeps_pitch_and_timing(self):
        for name in ('one', 'cry'):
            subprocess.run(['ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=230:duration=1.2',
                            str(self.takes / (name + '.mp3'))], check=True)
        with patch.object(voices, 'master', wraps=voices.master) as encode:
            voices.build(self.script)
            self.assertEqual(encode.call_count, 2)
            encode.assert_any_call(self.takes / 'one.mp3', self.out / 'one.webm', False, 1.2)
            encode.assert_any_call(self.takes / 'cry.mp3', self.out / 'cry.webm', True, 1.2)
            first = self.bank.read_bytes()
            voices.build(self.script)
            self.assertEqual(encode.call_count, 2)
            self.assertEqual(self.bank.read_bytes(), first)
        self.assertFalse(self.old.exists())
        index = json.loads(first)
        self.assertEqual(index['ext'], 'webm')
        self.assertEqual(index['lines']['a'], index['lines']['b'])
        self.assertEqual(index['lines']['a'][0][1], 1)
        for name in ('one', 'cry'):
            info = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,channels',
                                            '-of', 'json', str(self.out / (name + '.webm'))])
            self.assertEqual(json.loads(info)['streams'], [dict(codec_name='opus', channels=1)])


if __name__ == '__main__':
    unittest.main()
