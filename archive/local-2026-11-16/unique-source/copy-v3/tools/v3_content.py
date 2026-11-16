# copy v3 changes over copy v2. key: (en, ja, de, es). Order = render order within a section.
C1 = "Encyclopaedia Britannica: Equal temperament"
C2 = "Wikipedia: Scientific pitch notation"
C3 = "ISO 16:1975 Acoustics — Standard tuning frequency"
C4 = "UNSW Music Acoustics: Note names, MIDI numbers and frequencies"
U1 = "https://www.britannica.com/art/equal-temperament"
U2 = "https://en.wikipedia.org/wiki/Scientific_pitch_notation"
U3 = "https://www.iso.org/standard/3601.html"
U4 = "https://newt.phys.unsw.edu.au/jw/notes.html"
S = lambda v: (v, v, v, v)

CHANGES = {
# ---- hero ----
"page.sub": ("This voice tuner shows your note, Hz and cents in real time, then lets you hear a note and sing it back to check yourself.", None, None, None),
# ---- H2 titles ----
"body.h2.howTo": ("How to use the voice tuner in three steps", "ボイスチューナーの使い方（3ステップ）", "So nutzt du das Stimmgerät für Gesang in drei Schritten", "Cómo usar el afinador de voz en tres pasos"),
"body.h2.views": ("Voice tuner views: keyboard or pitch line?", "ボイスチューナーの表示：鍵盤と音程ライン", None, None),
"body.h2.notation": ("Note names in the voice tuner: fixed do or letters", None, None, None),
"body.h2.tips": ("Tips for cleaner voice tuner readings", "ボイスチューナーできれいに測るコツ", "Tipps für saubere Messwerte mit dem Stimmgerät für Gesang", "Consejos para lecturas más limpias con el afinador de voz"),
# ---- howTo ----
"body.howTo.p1": (
 "SingMatch is a voice tuner for singing that runs in your browser: you sing, and it shows which note you are on and how far off you are. Using it takes three steps:",
 "SingMatch は、ブラウザで使えるボイスチューナーです。歌うと、いま出している音名とそのズレがすぐにわかります。使い方は3ステップです。",
 "SingMatch ist ein Stimmgerät für Gesang, das im Browser läuft: Du singst, und es zeigt dir, welchen Ton du triffst und wie weit du danebenliegst. So geht es in drei Schritten:",
 "SingMatch es un afinador de voz que funciona en tu navegador: cantas y te muestra qué nota estás cantando y cuánto te desvías. Se usa en tres pasos:"),
"body.howTo.step1": ("Press Start listening and allow microphone access.", "「マイクをオンにする」を押し、マイクへのアクセスを許可します。", "Tippe auf „Mikrofon starten“ und erlaube den Mikrofonzugriff.", "Pulsa «Activar micrófono» y permite el acceso al micrófono."),
"body.howTo.step2": ("Sing one steady note: you see its name, its frequency in Hz and how many cents you are above or below it, and the matching key glows.", "一つの音をまっすぐ伸ばして歌います。音名・周波数（Hz）・何セント高いか低いかが表示され、その音の鍵盤が光ります。", "Sing einen Ton gleichmäßig: Du siehst den Tonnamen, die Frequenz in Hz und wie viele Cent du darüber oder darunter liegst, und die passende Taste leuchtet.", "Canta una nota sostenida: verás su nombre, su frecuencia en Hz y cuántos cents estás por encima o por debajo, y la tecla correspondiente se ilumina."),
"body.howTo.step3": ("Open the Match test tab to hear target notes and sing them back.", "「歌い返しテスト」タブを開き、お手本の音を聴いて歌い返します。", "Öffne den Tab „Nachsing-Test“, hör dir Zieltöne an und sing sie nach.", "Abre la pestaña «Test de afinación» para escuchar notas objetivo y repetirlas cantando."),
"body.howTo.p2": ("The voice tuner works right on this page, and no account is needed.", "すべてこのページの中で完結し、アカウント登録は不要です。", "Das Stimmgerät für Gesang läuft direkt auf dieser Seite, ein Konto brauchst du nicht.", "Todo ocurre en esta página y no necesitas una cuenta."),
# ---- views ----
"body.views.p1": (
 "The keyboard is the voice tuner view for aiming at one note; the pitch line is the view for seeing how your voice moves over time. The keyboard runs from C2 to C7, and tapping a key plays it. While the microphone is on, the key for the note you sing glows but stays silent, so the piano never covers your voice.",
 "鍵盤は一つの音に狙いを定めるための表示、音程ラインは声の動きを時間で追うための表示です。鍵盤の範囲はC2〜C7で、タップするとその音が鳴ります。マイクがオンのあいだは、歌った音の鍵盤が光りますが音は鳴らないので、ピアノの音で自分の声がかき消されません。",
 "Die Klaviatur ist die Ansicht, um einzelne Töne zu treffen; die Tonhöhenlinie zeigt, wie sich deine Stimme über die Zeit bewegt. Die Klaviatur reicht von C2 bis C7; tippe auf eine Taste, um sie zu hören. Solange das Mikrofon läuft, leuchtet die Taste zu deinem gesungenen Ton, bleibt aber stumm – so überdeckt das Klavier deine Stimme nicht.",
 "El teclado es la vista del afinador de voz para apuntar a una nota; la línea de tono es la vista para ver cómo se mueve tu voz con el tiempo. El teclado va de C2 a C7 y, al tocar una tecla, suena. Mientras el micrófono está activo, la tecla de la nota que cantas se ilumina pero no suena, para que el piano no tape tu voz."),
# ---- scoring ----
"body.scoring.p1": (
 "The match test is a listen-and-sing-back quiz that sits next to the voice tuner: each round plays a target note, you sing it back once, and SingMatch shows how close you landed. It has 3 rounds by default (you can change the number before you start), and the targets are the natural notes from C4 to B4. Each round goes like this:",
 "歌い返し音程テストは、ボイスチューナーと並んで使える「聴いて歌い返す」テストです。各問でお手本の音が鳴り、1回歌い返すと、どれだけ近かったかが表示されます。初期設定は3問で開始前に変更でき、お手本はC4〜B4の幹音（ピアノの白鍵の音）です。各問の流れは次のとおりです。",
 "Der Nachsing-Test ist ein Hör-und-Nachsing-Quiz direkt neben dem Stimmgerät für Gesang: Jede Runde spielt einen Zielton, du singst ihn einmal nach, und SingMatch zeigt, wie nah du dran warst. Standardmäßig gibt es 3 Runden (die Anzahl kannst du vor dem Start ändern); die Zieltöne sind die Stammtöne von C4 bis H4. So läuft eine Runde ab:",
 "El test de afinación es una prueba de escuchar y repetir que acompaña al afinador de voz: cada ronda reproduce una nota objetivo, la repites cantando una vez y SingMatch te muestra cuánto te acercaste. Tiene 3 rondas por defecto (puedes cambiar el número antes de empezar) y las notas objetivo son las notas naturales de C4 a B4 (de Do a Si). Cada ronda funciona así:"),
"body.scoring.step1": ("Listen to the target note.", "お手本の音を聴きます。", "Hör dir den Zielton an.", "Escucha la nota objetivo."),
"body.scoring.step2": ("Press Record and sing the same note.", "「測定する」を押して、同じ音を歌います。", "Tippe auf „Messen“ und sing denselben Ton.", "Pulsa «Medir» y canta la misma nota."),
"body.scoring.step3": ("Press Stop to see your result.", "「止める」を押すと結果が表示されます。", "Tippe auf „Stopp“, um dein Ergebnis zu sehen.", "Pulsa «Parar» para ver tu resultado."),
"body.scoring.p2": (
 "The result is either In tune or how many cents sharp or flat you were. In tune means within 30 cents of the target, a threshold SingMatch chose for this test. A cent is one hundredth of an equal-tempered semitone ({cite1}), so 30 cents is a little under a third of a semitone.",
 "結果は「合っています」か、何セント高い・低いかで表示されます。「合っています」はお手本から30セント以内という意味で、この値は SingMatch がこのテストのために決めた基準です。1セントは平均律の半音の100分の1なので（{cite1}）、30セントは半音の3分の1弱にあたります。",
 "Das Ergebnis lautet entweder „Getroffen“ oder wie viele Cent du zu hoch oder zu tief warst. „Getroffen“ heißt: höchstens 30 Cent vom Zielton entfernt – eine Grenze, die SingMatch für diesen Test festgelegt hat. Ein Cent ist ein Hundertstel eines gleichstufig temperierten Halbtons ({cite1}); 30 Cent sind also knapp ein Drittel Halbton.",
 "El resultado es «Afinado» o cuántos cents quedaste por encima o por debajo. «Afinado» significa a 30 cents o menos de la nota objetivo, un umbral que SingMatch eligió para este test. Un cent es la centésima parte de un semitono temperado ({cite1}), así que 30 cents son algo menos de un tercio de semitono."),
"body.scoring.p3": (
 "If no steady note is picked up, the round says so. At the end you see how many rounds were in tune and a list of each target and your result.",
 "安定した音を拾えなかったときは、そのことが表示されます。最後に、合っていた問題数と、各問のお手本と結果の一覧が表示されます。",
 "Kommt kein stabiler Ton an, wird das angezeigt. Am Ende siehst du, wie viele Runden getroffen waren, und eine Liste mit jedem Zielton und deinem Ergebnis.",
 "Si no se capta una nota estable, se indica. Al final verás cuántas rondas salieron afinadas y una lista con cada nota objetivo y tu resultado."),
# ---- notation ----
"body.notation.p1": (
 "The voice tuner can name notes in two ways, letter + octave or fixed do; pick the one you read more easily:",
 "ボイスチューナーの音名表示は「英語音名＋オクターブ」と「ドレミ（固定ド）」の2種類です。読みやすいほうを選んでください。",
 "SingMatch benennt Töne auf zwei Arten – mit Buchstaben und Oktave oder mit fester Do; wähle, was du leichter liest:",
 "El afinador de voz puede nombrar las notas de dos maneras, con letras y octava o con do fijo; elige la que leas mejor:"),
"body.notation.item1": ("Letter + octave: names such as A4 or C#4.", "英語音名＋オクターブ：A4、C#4 のような表示。", "Buchstaben + Oktave: Namen wie A4 oder C#4.", "Letras + octava: nombres como A4 o C#4."),
"body.notation.item2": ("Fixed do: do, re, mi, fa, sol, la, ti, where do is always C.", "ドレミ（固定ド）：ド・レ・ミ・ファ・ソ・ラ・シ。ドは常にCです。", "Feste Do: do, re, mi, fa, so, la, ti – do ist immer C.", "Do fijo: Do, Re, Mi, Fa, Sol, La, Si; Do siempre es C."),
"body.notation.p2": (
 "Both modes use the octave numbers of scientific pitch notation, in which middle C is C4 ({cite2}). SingMatch tunes A4 to 440 Hz, the standard tuning frequency for A set by ISO 16 ({cite3}). In equal temperament each semitone multiplies the frequency by the twelfth root of 2 ({cite4}), which puts C4 at about 261.6 Hz.",
 "どちらの表示でも、オクターブ番号は科学的音名表記に従い、中央のドはC4です（{cite2}）。SingMatch は、ISO 16 が定める標準調律周波数に合わせて A4 を440 Hzにしています（{cite3}）。平均律では半音ごとに周波数が2の12乗根倍になるため（{cite4}）、C4は約261.6 Hzになります。",
 "In beiden Modi stehen Oktavzahlen nach der wissenschaftlichen Notation, in der das mittlere C C4 heißt ({cite2}). SingMatch stimmt A4 auf 440 Hz, die Standard-Stimmfrequenz für A nach ISO 16 ({cite3}). In gleichstufiger Stimmung multipliziert jeder Halbton die Frequenz mit der zwölften Wurzel aus 2 ({cite4}); daraus ergibt sich für C4 etwa 261,6 Hz.",
 "Los dos modos usan los números de octava de la notación científica, en la que el do central es C4 ({cite2}). SingMatch afina A4 a 440 Hz, la frecuencia de afinación estándar para el La que fija la norma ISO 16 ({cite3}). En el temperamento igual, cada semitono multiplica la frecuencia por la raíz duodécima de 2 ({cite4}), lo que sitúa C4 en unos 261,6 Hz."),
"body.notation.p3": (
 "Sharps are shown with #, for example C#4 or do#4, and the key labels, the reading and the pitch line axis switch together. Note names are not the same everywhere: in German-speaking countries H is used for B, and B for B♭ ({cite4}).",
 "シャープは「#」で表示します（例：C#4、ド#4）。鍵盤の表示、読み取り値、音程ラインの目盛りはまとめて切り替わります。なお音名の書き方は国によって異なり、ドイツ語圏ではBをH、B♭をBと書きます（{cite4}）。",
 "Im Buchstabenmodus nutzt SingMatch die deutsche Schreibweise: H steht für den Ton, der international B heißt, und B für B♭ ({cite4}). Andere erhöhte Töne erscheinen mit #, zum Beispiel C#4 oder do#4. Tastenbeschriftung, Anzeige und Achse der Tonhöhenlinie wechseln gemeinsam.",
 "Las alteraciones se muestran con #, por ejemplo C#4 o Do#4, y las etiquetas del teclado, la lectura y el eje de la línea de tono cambian a la vez. Los nombres de las notas no son iguales en todas partes: en los países de habla alemana se usa H para B y B para B♭ ({cite4})."),
# ---- tips ----
"body.tips.p1": (
 "A voice tuner reads your voice most cleanly when it hears one steady vowel, at a fixed distance, with no speaker sound leaking in. In practice:",
 "ボイスチューナーが声をきれいに読み取れるのは、一つの母音をまっすぐ伸ばし、マイクとの距離が一定で、スピーカーの音が入らないときです。具体的には次のとおりです。",
 "Ein Stimmgerät für Gesang liest deine Stimme am saubersten, wenn es einen gleichmäßigen Vokal aus festem Abstand hört und kein Lautsprecherton durchklingt. Konkret:",
 "Un afinador de voz lee tu voz con más limpieza cuando oye una vocal sostenida, a una distancia fija y sin que se cuele el sonido del altavoz. En la práctica:"),
"body.tips.item1": ("Use headphones, especially on a phone or laptop, so the speaker does not leak into the microphone.", "特にスマホやノートPCでは、スピーカーの音がマイクに入らないようイヤホンを使う。", "Nimm Kopfhörer, vor allem am Handy oder Laptop, damit der Lautsprecher nicht ins Mikrofon durchklingt.", "Usa auriculares, sobre todo en el móvil o el portátil, para que el altavoz no se cuele en el micrófono."),
"body.tips.item2": ("Sing an open vowel such as \"ah\" on one steady note.", "「アー」のような開いた母音で、一つの音をまっすぐ伸ばして歌う。", "Sing einen offenen Vokal wie „Aaa“ gleichmäßig auf einem Ton.", "Canta una vocal abierta como «aaa» en una sola nota sostenida."),
"body.tips.item3": ("Keep the same distance from the mic and choose a quiet room.", "マイクとの距離を一定に保ち、静かな部屋で歌う。", "Halte den Abstand zum Mikrofon konstant und such dir einen ruhigen Raum.", "Mantén la misma distancia al micrófono y elige una habitación tranquila."),
"body.tips.item4": ("If no clear pitch shows up, move closer or sing a little louder.", "音程がはっきり表示されないときは、マイクに近づくか少し大きめの声で歌う。", "Erscheint keine klare Tonhöhe, geh näher ran oder sing etwas lauter.", "Si no aparece una nota clara, acércate o canta un poco más fuerte."),
# ---- notInVersion ----
"body.notInVersion.p1": (
 "This version is a voice tuner plus a match test, nothing more. It does not include:",
 "このバージョンは、ボイスチューナーと歌い返し音程テストだけの構成です。次の機能はありません。",
 "Diese Version ist ein Stimmgerät für Gesang mit Nachsing-Test – mehr nicht. Nicht enthalten sind:",
 "Esta versión es un afinador de voz con un test de afinación, nada más. No incluye:"),
"body.notInVersion.item1": ("Saving or downloading recordings", "録音の保存・ダウンロード", "Aufnahmen speichern oder herunterladen", "Guardar o descargar grabaciones"),
"body.notInVersion.item2": ("Auto-tune or pitch correction", "オートチューン（音程補正）", "Autotune oder Tonhöhenkorrektur", "Autotune o corrección de tono"),
"body.notInVersion.item3": ("Accounts or saved practice history", "アカウントや練習履歴の保存", "Konten oder gespeicherter Übungsverlauf", "Cuentas o historial de práctica guardado"),
"body.notInVersion.item4": ("A shareable scorecard", "共有できるスコアカード", "Eine teilbare Auswertung", "Una tarjeta de resultados para compartir"),
"body.notInVersion.p2": ("The match test uses a fixed set of target notes from C4 to B4.", "歌い返しテストのお手本はC4〜B4の固定の音です。", "Der Nachsing-Test nutzt feste Zieltöne von C4 bis H4.", "El test usa un conjunto fijo de notas objetivo de C4 a B4."),
# ---- sources ----
"body.h2.sources": ("Sources", "出典", "Quellen", "Fuentes"),
"cite.1.label": S(C1), "cite.1.url": S(U1),
"cite.2.label": S(C2), "cite.2.url": S(U2),
"cite.3.label": S(C3), "cite.3.url": S(U3),
"cite.4.label": S(C4), "cite.4.url": S(U4),
# ---- allow mic ----
"allowMicSteps": (
 "To use the voice tuner, allow microphone access for this page in your browser's site settings:",
 "ボイスチューナーを使うには、ブラウザのサイト設定でこのページのマイクを許可してください。",
 "Um das Stimmgerät für Gesang zu nutzen, gib das Mikrofon für diese Seite in den Website-Einstellungen deines Browsers frei:",
 "Para usar el afinador de voz, permite el micrófono para esta página en la configuración del sitio de tu navegador:"),
"allowMic.step1": ("Open the site settings for this page, usually from the icon at the left of the address bar.", "このページのサイト設定を開きます（多くの場合、アドレスバー左のアイコンから開けます）。", "Öffne die Website-Einstellungen für diese Seite – meist über das Symbol links in der Adressleiste.", "Abre la configuración del sitio para esta página (normalmente desde el icono a la izquierda de la barra de direcciones)."),
"allowMic.step2": ("Set Microphone to Allow.", "マイクを「許可」にします。", "Stelle das Mikrofon auf „Zulassen“.", "Pon el micrófono en «Permitir»."),
"allowMic.step3": ("Press Start listening again.", "もう一度「マイクをオンにする」を押します。", "Tippe erneut auf „Mikrofon starten“.", "Vuelve a pulsar «Activar micrófono»."),
"allowMic.phone": ("On a phone, also check in your system settings that the browser itself is allowed to use the microphone.", "スマホでは、端末の設定でブラウザ自体にマイクの使用が許可されているかも確認してください。", "Prüfe am Handy außerdem in den Systemeinstellungen, ob der Browser selbst das Mikrofon nutzen darf.", "En el móvil, comprueba también en los ajustes del sistema que el propio navegador tenga permiso para usar el micrófono."),
# ---- FAQ (answer-first) ----
"faq.f2.q": ("Why does a key light up but not play when I sing into the voice tuner?", None, None, None),
"faq.f2.a": (
 "The key stays silent on purpose: the glow only shows the note the voice tuner heard from you. A silent key stops the piano from masking your own voice, so you can hear and fix drift yourself.",
 "鍵盤を鳴らさないのは意図的な仕様です。光る鍵盤は、マイクが聞き取ったあなたの音を示しているだけです。鍵盤が鳴らなければピアノの音が自分の声を隠さず、ズレを自分の耳で聴いて直せます。",
 "Das ist Absicht: Das Leuchten zeigt nur den Ton, den das Mikrofon von dir gehört hat. Weil die Taste stumm bleibt, überdeckt das Klavier deine Stimme nicht – so hörst du Abweichungen selbst und kannst nachkorrigieren.",
 "Es a propósito: la luz solo indica la nota que el micrófono oyó de ti. Al no sonar, el piano no tapa tu voz y puedes oír y corregir tú mismo cualquier desvío."),
"faq.f3.a": (
 "The keyboard is for hitting single target notes; the pitch line is for seeing how your voice moves through a phrase. Switch to the pitch line to spot slides into notes, wobble, or drifting at the end of a held vowel.",
 "一つの目標の音に合わせるなら鍵盤、フレーズの中で声がどう動くかを見るなら音程ラインです。しゃくり、揺れ、伸ばした母音の終わりの下がりを見たいときは音程ラインに切り替えてください。",
 "Die Klaviatur ist für einzelne Zieltöne da, die Tonhöhenlinie für den Verlauf deiner Stimme durch eine Phrase. Wechsle zur Linie, um Schleifer in den Ton, Wackler oder ein Absacken am Ende eines gehaltenen Vokals zu sehen.",
 "El teclado sirve para dar notas sueltas; la línea de tono, para ver cómo se mueve tu voz en una frase. Cambia a la línea para ver entradas arrastradas, vaivenes o caídas al final de una vocal sostenida."),
"faq.f5.a": (
 "No, you don't need perfect pitch. The match test always plays the target first, and the keyboard in the voice tuner gives you a reference note anytime. The tool is for matching and correcting, not for naming notes from memory.",
 None,
 "Nein, ein absolutes Gehör brauchst du nicht. Im Test hörst du den Zielton immer zuerst, und beim Üben gibt dir die Klaviatur jederzeit eine Referenz. Es geht ums Treffen und Korrigieren, nicht ums Benennen von Tönen aus dem Gedächtnis.",
 "No, no necesitas oído absoluto. En el test siempre oyes primero la nota objetivo, y al practicar el teclado te da una referencia cuando quieras. La herramienta sirve para igualar y corregir, no para adivinar notas de memoria."),
"faq.f7.a": (
 "Headphones keep the speaker out of the mic, so the voice tuner hears only you. On phones and laptops the speaker can leak into the microphone and mix the target note into the reading.",
 "イヤホンを使うと、スピーカーの音がマイクに入らず、ボイスチューナーがあなたの声だけを拾えるからです。スマホやノートPCでは、お手本の音がマイクに入って測定に混ざることがあります。",
 "Mit Kopfhörern gelangt kein Lautsprecherton ins Mikrofon, und das Stimmgerät für Gesang hört nur dich. Bei Handys und Laptops kann sonst der Zielton ins Mikrofon durchklingen und sich in die Messung mischen.",
 "Con auriculares el altavoz no se cuela en el micrófono y el afinador de voz solo te oye a ti. En móviles y portátiles, la nota objetivo puede colarse en el micrófono y mezclarse con la lectura."),
"faq.f8.a": (
 "Fixed do is a naming system in which do is always C, re is D, and so on, in every key. Sharps are shown as do#, re# and so on.",
 "固定ドとは、どの調でもドを常にC、レをD……とする読み方です。シャープはド#、レ#のように表示します。",
 "Feste Do ist eine Benennung, bei der do immer C ist, re immer D und so weiter – in jeder Tonart. Erhöhte Töne erscheinen als do#, re# usw.",
 "El do fijo es un sistema en el que Do siempre es C, Re es D, y así sucesivamente, en cualquier tonalidad. Las notas alteradas se muestran como Do#, Re#, etc."),
"faq.f9.a": (
 "No, you don't need an account; the voice tuner works as soon as you allow the microphone.",
 "いいえ、不要です。マイクを許可すれば、すぐに使えます。",
 "Nein, ein Konto brauchst du nicht – das Stimmgerät für Gesang funktioniert, sobald du das Mikrofon freigibst.",
 "No, no necesitas una cuenta: el afinador de voz funciona en cuanto permites el micrófono."),
}

from v3_patch_v4align import DROP, SET
for _k in DROP: CHANGES.pop(_k)
CHANGES.update(SET)

# Render structure: follow preview-v4 render.ts + raw/suggested-render-v4.patch (see copy-v3-notes.md §3).
