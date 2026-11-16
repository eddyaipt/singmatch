# Builds copy-v2 JSONs: 99 keys from the previous i18n-copy (read-only) + 35 reviewed 剑主 extras + 13 body keys + 1 note key.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(HERE)
PREV = os.path.join(os.path.dirname(OUT), "2026-11-14_204433_CST_singmatch-i18n-copy")
L = ["en", "ja", "de", "es"]
d = {l: json.load(open(os.path.join(PREV, f"{l}.json"), encoding="utf-8")) for l in L}
EN_ONLY = "EN"  # marker: use English value in ja/de/es
# key: (en, ja, de, es)
NEW = [
# ---- 35 剑主 extras (reviewed) ----
("skipToTool","Skip to the tool","ツールへ移動","Zum Tool springen","Ir a la herramienta"),
("navAbout","About","SingMatch について","Über SingMatch","Acerca de"),
("navPrivacy","Privacy","プライバシー","Datenschutz","Privacidad"),
("footerTerms","Terms","利用規約","Nutzungsbedingungen","Términos"),
("footerLicenses","Third-party notices","サードパーティのライセンス表記","Hinweise zu Drittanbieter-Software","Avisos de terceros"),
("footerLanguage","Language","言語","Sprache","Idioma"),
("footerPreview","Private preview — not published and not indexed.","非公開プレビュー：公開されておらず、検索エンジンにも登録されていません。","Private Vorschau – nicht veröffentlicht und nicht indexiert.","Vista previa privada: no publicada ni indexada."),
("footerLegalEnglish","Legal pages are in English for now.","法的情報のページは、現在英語のみです。","Die rechtlichen Seiten gibt es vorerst nur auf Englisch.","Por ahora, las páginas legales solo están en inglés."),
("viewLabel","View","表示","Ansicht","Vista"),
("promptHung","Still waiting for your microphone choice. Look for the permission prompt near the address bar.","マイクの許可・不許可の選択を待っています。アドレスバー付近に表示される確認メッセージを探してください。","Wir warten noch auf deine Mikrofon-Entscheidung. Die Abfrage erscheint meist neben der Adressleiste.","Seguimos esperando tu decisión sobre el micrófono. Busca el aviso de permiso junto a la barra de direcciones."),
("promptCancel","Cancel","キャンセル","Abbrechen","Cancelar"),
("statusStopped","Stopped. Your last note and pitch line stay on screen.","停止しました。最後の音と音程ラインは画面に残ります。","Gestoppt. Dein letzter Ton und die Tonhöhenlinie bleiben sichtbar.","Detenido. Tu última nota y la línea de tono siguen en pantalla."),
("errInsecure","Microphone access needs a secure (https) connection. Reload this page over https and try again.","マイクを使うには安全な接続（https）が必要です。https でこのページを開き直して、もう一度お試しください。","Der Mikrofonzugriff braucht eine sichere Verbindung (https). Lade die Seite über https neu und versuch es noch einmal.","El acceso al micrófono necesita una conexión segura (https). Vuelve a cargar esta página con https e inténtalo de nuevo."),
("errDeviceLost","The microphone stopped sending sound. Check the connection, then press Start listening again.","マイクから音が届かなくなりました。接続を確認してから、もう一度「マイクをオンにする」を押してください。","Vom Mikrofon kommt kein Ton mehr an. Prüfe die Verbindung und tippe dann erneut auf „Mikrofon starten“.","El micrófono dejó de enviar sonido. Revisa la conexión y vuelve a pulsar «Activar micrófono»."),
("audioSuspended","Sound is paused for this page. Tap or click here to turn it back on.","このページの音声が一時停止されています。ここをタップまたはクリックすると再開します。","Der Ton für diese Seite ist pausiert. Tippe oder klicke hier, um ihn wieder einzuschalten.","El sonido de esta página está en pausa. Toca o haz clic aquí para reactivarlo."),
("allowMicSteps","Open your browser's site settings for this page — usually from the icon at the left of the address bar — set Microphone to Allow, then press Start listening again. On a phone, also check that the browser itself is allowed to use the microphone in your system settings.","ブラウザでこのページのサイト設定を開き（多くの場合、アドレスバー左のアイコンから開けます）、マイクを「許可」にしてから、もう一度「マイクをオンにする」を押してください。スマホでは、端末の設定でブラウザ自体にマイクの使用が許可されているかも確認してください。","Öffne die Website-Einstellungen deines Browsers für diese Seite – meist über das Symbol links in der Adressleiste –, stelle das Mikrofon auf „Zulassen“ und tippe dann erneut auf „Mikrofon starten“. Prüfe am Handy außerdem in den Systemeinstellungen, ob der Browser selbst das Mikrofon nutzen darf.","Abre la configuración del sitio de tu navegador para esta página (normalmente desde el icono a la izquierda de la barra de direcciones), pon el micrófono en «Permitir» y vuelve a pulsar «Activar micrófono». En el móvil, comprueba también en los ajustes del sistema que el propio navegador tenga permiso para usar el micrófono."),
("pitchLineLabel","Pitch line for the last 10 seconds","直近10秒間の音程ライン","Tonhöhenlinie der letzten 10 Sekunden","Línea de tono de los últimos 10 segundos"),
("keyboardLabel","Piano keyboard, C2 to C7","ピアノ鍵盤（C2〜C7）","Klaviatur, C2 bis C7","Teclado de piano, de C2 a C7"),
("recordingNow","Listening to your take… press Stop when you're done.","聴き取り中… 歌い終わったら「止める」を押してください。","Ich höre zu … tippe auf „Stopp“, wenn du fertig bist.","Escuchando tu intento… pulsa «Parar» cuando termines."),
("retryNoPitch","Let's try that one again. Press Record and sing the note.","もう一度やってみましょう。「測定する」を押して、その音を歌ってください。","Versuch es gleich noch einmal. Tippe auf „Messen“ und sing den Ton.","Intentémoslo otra vez. Pulsa «Medir» y canta la nota."),
("doneTarget","Target","お手本","Zielton","Objetivo"),
("doneResult","Result","結果","Ergebnis","Resultado"),
("bodyPending","Section text coming soon.","この項目の本文は準備中です。","Der Text zu diesem Abschnitt folgt bald.","El texto de esta sección llegará pronto."),
("faqTitle","Frequently asked questions","よくある質問","Häufige Fragen","Preguntas frecuentes"),
("aboutTitle","About SingMatch",EN_ONLY,EN_ONLY,EN_ONLY),
("aboutBody","SingMatch is a singing pitch trainer that runs in your browser. Live practice shows the note you sing, its frequency and how many cents you are off, on a C2–C7 keyboard or a 10-second pitch line. The match test plays a target note and shows how close your sung note lands. Pitch detection uses the open-source pitchy library. In this version, reference and target notes are synthesized in your browser.",EN_ONLY,EN_ONLY,EN_ONLY),
("privacyTitle","Privacy",EN_ONLY,EN_ONLY,EN_ONLY),
("privacyBody","Your microphone turns on only after you press Start listening or Record, and your browser asks for your permission first. You can turn it off at any time with Stop listening. This preview sets no cookies and loads no analytics or tracking scripts. [Pending] More details will be added here before launch. This text has not been reviewed by a lawyer.",EN_ONLY,EN_ONLY,EN_ONLY),
("privacyOperator","Operator: {operator}",EN_ONLY,EN_ONLY,EN_ONLY),
("operatorPending","[Pending: operator name and contact details]",EN_ONLY,EN_ONLY,EN_ONLY),
("termsTitle","Terms of use",EN_ONLY,EN_ONLY,EN_ONLY),
("termsBody","[Pending] The terms of use have not been written yet. This page is a placeholder in a private preview and has not been reviewed by a lawyer.",EN_ONLY,EN_ONLY,EN_ONLY),
("licensesTitle","Third-party notices",EN_ONLY,EN_ONLY,EN_ONLY),
("licensesIntro","SingMatch uses the following open-source software. Their copyright and permission notices are reproduced below as their licenses require.",EN_ONLY,EN_ONLY,EN_ONLY),
("licensesTones","In this version, reference and target notes are synthesized in the browser with the Web Audio API. No recorded instrument samples are used.",EN_ONLY,EN_ONLY,EN_ONLY),
# ---- body copy under H2s ----
("body.howTo.p1",
 "Three steps: 1. Press Start listening and allow microphone access. 2. Sing a steady note — you see its name, its frequency in Hz and how many cents you are above or below it, and the matching key glows. 3. Open the Match test tab to hear target notes and sing them back.",
 "手順は3つです。1. 「マイクをオンにする」を押し、マイクへのアクセスを許可します。2. 一つの音をまっすぐ伸ばして歌うと、音名・周波数（Hz）・何セント高いか低いかが表示され、その音の鍵盤が光ります。3. 「歌い返しテスト」タブを開き、お手本の音を聴いて歌い返します。",
 "Drei Schritte: 1. Tippe auf „Mikrofon starten“ und erlaube den Mikrofonzugriff. 2. Sing einen Ton gleichmäßig – du siehst den Tonnamen, die Frequenz in Hz und wie viele Cent du darüber oder darunter liegst, und die passende Taste leuchtet. 3. Öffne den Tab „Nachsing-Test“, hör dir Zieltöne an und sing sie nach.",
 "Tres pasos: 1. Pulsa «Activar micrófono» y permite el acceso al micrófono. 2. Canta una nota sostenida: verás su nombre, su frecuencia en Hz y cuántos cents estás por encima o por debajo, y la tecla correspondiente se ilumina. 3. Abre la pestaña «Test de afinación» para escuchar notas objetivo y repetirlas cantando."),
("body.howTo.p2",
 "Everything happens on this page, and no account is needed.",
 "すべてこのページの中で完結し、アカウント登録は不要です。",
 "Alles passiert auf dieser Seite, ein Konto brauchst du nicht.",
 "Todo ocurre en esta página y no necesitas una cuenta."),
("body.views.p1",
 "Use the keyboard to aim at one note at a time. It runs from C2 to C7; tap a key to hear it. While the microphone is on, the key for the note you sing glows but stays silent, so the piano never covers your voice.",
 "一つの音に狙いを定めるときは鍵盤を使います。範囲はC2〜C7で、鍵盤をタップするとその音が鳴ります。マイクがオンのあいだは、歌った音の鍵盤が光りますが音は鳴らないので、ピアノの音で自分の声がかき消されません。",
 "Mit der Klaviatur zielst du auf einzelne Töne. Sie reicht von C2 bis C7; tippe auf eine Taste, um sie zu hören. Solange das Mikrofon läuft, leuchtet die Taste zu deinem gesungenen Ton, bleibt aber stumm – so überdeckt das Klavier deine Stimme nicht.",
 "Usa el teclado para apuntar a una nota cada vez. Va de C2 a C7; toca una tecla para oírla. Mientras el micrófono está activo, la tecla de la nota que cantas se ilumina pero no suena, para que el piano no tape tu voz."),
("body.views.p2",
 "Use the pitch line to see how your voice moves over the last 10 seconds — sliding into a note, wavering, or drifting at the end of a held vowel. You can switch between the two views without turning the microphone off.",
 "声が直近10秒間でどう動いたか（しゃくり、揺れ、伸ばした母音の終わりの下がりなど）を見たいときは音程ラインを使います。マイクをオフにしなくても、二つの表示を切り替えられます。",
 "Die Tonhöhenlinie zeigt, wie sich deine Stimme in den letzten 10 Sekunden bewegt hat – Schleifer in den Ton, Wackler oder ein Absacken am Ende eines gehaltenen Vokals. Du kannst zwischen beiden Ansichten wechseln, ohne das Mikrofon auszuschalten.",
 "Usa la línea de tono para ver cómo se movió tu voz en los últimos 10 segundos: entradas arrastradas, vaivenes o caídas al final de una vocal sostenida. Puedes cambiar entre las dos vistas sin apagar el micrófono."),
("body.scoring.p1",
 "The match test has 3 rounds by default, and you can change the number before you start. Target notes are the natural notes from C4 to B4, and each round gives you one take: listen to the target, press Record, sing it back and press Stop.",
 "歌い返しテストは初期設定で3問で、開始前に問題数を変えられます。お手本はC4〜B4の幹音（ピアノの白鍵の音）です。各問の測定は1回で、お手本を聴き、「測定する」を押して歌い返し、「止める」を押します。",
 "Der Nachsing-Test hat standardmäßig 3 Runden; die Anzahl kannst du vor dem Start ändern. Die Zieltöne sind die Stammtöne von C4 bis H4, und pro Runde hast du einen Versuch: Zielton anhören, auf „Messen“ tippen, nachsingen und auf „Stopp“ tippen.",
 "El test de afinación tiene 3 rondas por defecto y puedes cambiar el número antes de empezar. Las notas objetivo son las notas naturales de C4 a B4 (de Do a Si), y cada ronda te da un solo intento: escucha la nota, pulsa «Medir», repítela cantando y pulsa «Parar»."),
("body.scoring.p2",
 "After each take you see either In tune or how many cents sharp or flat you were. If no steady note is picked up, the round says so. At the end you see how many rounds were in tune and a list of each target and your result.",
 "測定のたびに「合っています」か、何セント高い・低いかが表示されます。安定した音を拾えなかったときは、そのことが表示されます。最後に、合っていた問題数と、各問のお手本と結果の一覧が表示されます。",
 "Nach jedem Versuch siehst du entweder „Getroffen“ oder wie viele Cent du zu hoch oder zu tief warst. Kommt kein stabiler Ton an, wird das angezeigt. Am Ende siehst du, wie viele Runden getroffen waren, und eine Liste mit jedem Zielton und deinem Ergebnis.",
 "Tras cada intento verás «Afinado» o cuántos cents quedaste por encima o por debajo. Si no se capta una nota estable, se indica. Al final verás cuántas rondas salieron afinadas y una lista con cada nota objetivo y tu resultado."),
("bodyGated.scoring.rule",
 "How a take is judged: the test takes the middle value (median) of the pitch you sang and compares it with the target. Within 30 cents — about a third of a semitone — counts as in tune, and singing the same note one or two octaves higher or lower still counts.",
 "判定のしかた：測定した区間の音の高さの中央値をお手本と比べます。30セント（半音の約3分の1）以内なら「合っています」となり、同じ音を1〜2オクターブ上や下で歌っても正解になります。",
 "So wird bewertet: Der Test nimmt den mittleren Wert (Median) der Tonhöhe deines Versuchs und vergleicht ihn mit dem Zielton. Innerhalb von 30 Cent – etwa einem Drittel Halbton – gilt als getroffen, und derselbe Ton eine oder zwei Oktaven höher oder tiefer zählt ebenfalls.",
 "Cómo se evalúa: el test toma el valor central (la mediana) de la altura que cantaste y lo compara con la nota objetivo. A 30 cents o menos —un tercio de semitono, aproximadamente— cuenta como afinado, y la misma nota una o dos octavas más arriba o más abajo también cuenta."),
("body.notation.p1",
 "Choose Letter + octave to see names like A4, or Fixed do to see do, re, mi, fa, sol, la, ti, where do is always C. Both modes keep octave numbers from scientific pitch notation: C4 is middle C, about 261.6 Hz when A4 is tuned to 440 Hz.",
 "「英語音名＋オクターブ」を選ぶとA4のような表示に、「ドレミ（固定ド）」を選ぶとド・レ・ミ・ファ・ソ・ラ・シの表示になります。固定ドでは、ドは常にCです。どちらの表示でもオクターブ番号は国際式（科学的音名表記）で、C4が中央のド（A4 = 440 Hz のとき約261.6 Hz）です。",
 "Wähle „Buchstaben + Oktave“ für Namen wie A4 oder „Do Re Mi (feste Do)“ für do, re, mi, fa, so, la, ti – dabei ist do immer C. In beiden Modi stehen Oktavzahlen nach der wissenschaftlichen Notation: C4 ist das eingestrichene C, etwa 261,6 Hz bei A4 = 440 Hz.",
 "Elige «Letras + octava» para ver nombres como A4, o «Do Re Mi (do fijo)» para ver Do, Re, Mi, Fa, Sol, La, Si, donde Do es siempre C. Los dos modos usan los números de octava de la notación científica: C4 es el do central, unos 261,6 Hz con A4 afinado a 440 Hz."),
("body.notation.p2",
 "Sharps are shown with #, for example C#4 or do#4. The key labels, the reading and the pitch line axis all switch together.",
 "シャープは「#」で表示します（例：C#4、ド#4）。鍵盤の表示、読み取り値、音程ラインの目盛りはまとめて切り替わります。",
 "Im Buchstabenmodus gilt die deutsche Schreibweise: H steht für den Ton, der international B heißt, und B steht für B♭ (klingt gleich wie A#). Andere erhöhte Töne erscheinen mit #, zum Beispiel C#4 oder do#4. Tastenbeschriftung, Anzeige und Achse der Tonhöhenlinie wechseln gemeinsam.",
 "Las alteraciones se muestran con #, por ejemplo C#4 o Do#4. Las etiquetas del teclado, la lectura y el eje de la línea de tono cambian a la vez."),
("bodyGated.privacy.p1",
 "SingMatch works out the pitch inside your browser from the live microphone signal. No audio is saved, offered for download or sent to a server.",
 "SingMatch は、マイクの入力からブラウザ内で音程を計算します。音声を保存したり、ダウンロード用に書き出したり、サーバーに送ったりすることはありません。",
 "SingMatch berechnet die Tonhöhe in deinem Browser aus dem Live-Mikrofonsignal. Es wird kein Audio gespeichert, zum Download angeboten oder an einen Server gesendet.",
 "SingMatch calcula la altura dentro de tu navegador a partir de la señal en vivo del micrófono. No se guarda audio, no se ofrece para descargar ni se envía a ningún servidor."),
("body.tips.p1",
 "Use headphones, especially on a phone or laptop, so the speaker does not leak into the microphone. Sing an open vowel such as \"ah\" on one steady note, keep the same distance from the mic, and choose a quiet room. If no clear pitch shows up, move closer or sing a little louder.",
 "スピーカーの音がマイクに入らないよう、特にスマホやノートPCではイヤホンを使ってください。「アー」のような開いた母音で一つの音をまっすぐ伸ばし、マイクとの距離を一定に保ち、静かな部屋で歌いましょう。音程がはっきり表示されないときは、マイクに近づくか少し大きめの声で歌ってください。",
 "Nimm Kopfhörer, vor allem am Handy oder Laptop, damit der Lautsprecher nicht ins Mikrofon durchklingt. Sing einen offenen Vokal wie „Aaa“ gleichmäßig auf einem Ton, halte den Abstand zum Mikrofon konstant und such dir einen ruhigen Raum. Erscheint keine klare Tonhöhe, geh näher ran oder sing etwas lauter.",
 "Usa auriculares, sobre todo en el móvil o el portátil, para que el altavoz no se cuele en el micrófono. Canta una vocal abierta como «aaa» en una sola nota sostenida, mantén la misma distancia al micrófono y elige una habitación tranquila. Si no aparece una nota clara, acércate o canta un poco más fuerte."),
("body.notInVersion.p1",
 "This version does not save or download recordings, does not apply auto-tune or pitch correction, has no accounts or saved practice history, and has no shareable scorecard. The match test uses a fixed set of target notes from C4 to B4.",
 "このバージョンには、録音の保存・ダウンロード、オートチューン（音程補正）、アカウントや練習履歴の保存、共有できるスコアカードはありません。歌い返しテストのお手本はC4〜B4の固定の音です。",
 "Diese Version speichert keine Aufnahmen und bietet keinen Download an, korrigiert die Tonhöhe nicht (kein Autotune), hat keine Konten oder gespeicherten Übungsverlauf und keine teilbare Auswertung. Der Nachsing-Test nutzt feste Zieltöne von C4 bis H4.",
 "Esta versión no guarda ni descarga grabaciones, no aplica autotune ni corrección de tono, no tiene cuentas ni historial de práctica guardado y no ofrece una tarjeta de resultados para compartir. El test usa un conjunto fijo de notas objetivo de C4 a B4."),
# ---- note-name data key (recommended, see notes §4) ----
("notes.letterSharpNames","C#,D#,F#,G#,A#","C#,D#,F#,G#,A#","C#,D#,F#,G#,B","C#,D#,F#,G#,A#"),
]
en_only = []
for k, en, ja, de, es in NEW:
    for l, v in zip(L, (en, ja, de, es)):
        assert k not in d[l], k
        if v == EN_ONLY:
            v = en
            if k not in en_only: en_only.append(k)
        d[l][k] = v
for l in L:
    json.dump(d[l], open(os.path.join(OUT, f"{l}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    open(os.path.join(OUT, f"{l}.json"), "a").write("\n")
print("keys", {l: len(d[l]) for l in L}, "en_only", en_only)
