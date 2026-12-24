/* hints for iPhone: support page and privacy policy. The terminal tool with the same name has its own, in hints.js. */
window.LEGAL_DOC = {
  app: { slug: 'hints-ios', name: 'hints for iPhone' },
  support: {
    en: {
      description: 'Help and contact for hints, the iPhone app for discovering music by ear.',
      updated: 'hints for iPhone',
      intro: ['hints plays you 30 seconds of a song before it tells you whose it is. If something doesn’t work, start here. If that doesn’t help, write to me.'],
      sections: [
        { title: 'Contact', blocks: [
          'Write to [egenesio@proton.me](mailto:egenesio@proton.me), in English or Italian. It helps to say which iPhone and iOS version you have, and the hints version (Crate, then the gear, at the bottom of Settings).'
        ] },
        { title: 'I can’t hear anything', blocks: [
          'Turn the volume up while a song is playing. Previews play even when the iPhone is on silent. If the player doesn’t move, check your connection: previews are streamed from Apple.'
        ] },
        { title: 'No new songs arrive', blocks: [
          'hints needs a connection to find songs. Without Apple Music access, Apple limits how many songs the app can look up each minute, so wait a minute and try again. Connecting Apple Music makes the search faster.'
        ] },
        { title: 'Do I need Apple Music?', blocks: [
          'No. Discover, Daily Blind and the Crate work without an account or a subscription. You only need an Apple Music subscription to save your songs to a playlist.',
          'If you refused access and changed your mind, open the iPhone’s Settings app, find hints and turn on Apple Music.'
        ] },
        { title: 'Why do Spotify and YouTube Music open a search?', blocks: [
          'hints looks for songs in Apple’s catalog, so it knows the exact Apple Music link. In the other apps it searches for the title and the artist. You choose the app in Settings, under “Open songs in”.'
        ] },
        { title: 'Bring back songs I put off', blocks: [
          'Songs you swipe up come back after 30 days. To see them sooner, open the Crate, tap the gear and choose “Resurface Snoozed Songs”.'
        ] },
        { title: 'When does Daily Blind change?', blocks: [
          'At midnight UTC, at the same moment for everyone. In Italy that is 1:00 in winter and 2:00 in summer.'
        ] },
        { title: 'Delete my data', blocks: [
          'Open the Crate, tap the gear and choose “Reset All History”. This empties the Crate and deletes your swipes and Daily Blind results. To also remove the artists you picked and your settings, delete the app.'
        ] },
        { title: 'Privacy', blocks: ['What the app stores and sends is in the [privacy policy](/apps/hints-ios/privacy).'] }
      ]
    },
    it: {
      description: 'Aiuto e contatti per hints, l’app per iPhone per scoprire musica a orecchio.',
      updated: 'hints per iPhone',
      intro: ['hints ti fa sentire 30 secondi di un brano prima di dirti di chi è. Se qualcosa non funziona, parti da qui. Se non basta, scrivimi.'],
      sections: [
        { title: 'Contatti', blocks: [
          'Scrivi a [egenesio@proton.me](mailto:egenesio@proton.me), in italiano o in inglese. Mi aiuta sapere quale iPhone e quale versione di iOS hai, e la versione di hints (Raccolta, poi l’ingranaggio, in fondo alle Impostazioni).'
        ] },
        { title: 'Non sento niente', blocks: [
          'Alza il volume mentre un brano è in riproduzione. Le anteprime si sentono anche con l’iPhone in modalità silenziosa. Se il lettore non avanza, controlla la connessione: le anteprime arrivano in streaming da Apple.'
        ] },
        { title: 'Non arrivano nuovi brani', blocks: [
          'hints ha bisogno di una connessione per trovare i brani. Senza accesso ad Apple Music, Apple limita quanti brani l’app può cercare ogni minuto: aspetta un minuto e riprova. Collegare Apple Music rende la ricerca più veloce.'
        ] },
        { title: 'Mi serve Apple Music?', blocks: [
          'No. Scopri, Daily Blind e la Raccolta funzionano senza account e senza abbonamento. L’abbonamento ad Apple Music serve solo per salvare i brani in una playlist.',
          'Se hai negato l’accesso e hai cambiato idea, apri l’app Impostazioni dell’iPhone, cerca hints e attiva Apple Music.'
        ] },
        { title: 'Perché Spotify e YouTube Music aprono una ricerca?', blocks: [
          'hints cerca i brani nel catalogo di Apple, quindi conosce il link esatto di Apple Music. Nelle altre app cerca il titolo e l’artista. Scegli l’app nelle Impostazioni, alla voce “Apri i brani in”.'
        ] },
        { title: 'Ritrovare i brani rimandati', blocks: [
          'I brani che scorri in su tornano dopo 30 giorni. Per rivederli prima, apri la Raccolta, tocca l’ingranaggio e scegli “Riproponi i brani rimandati”.'
        ] },
        { title: 'Quando cambia il Daily Blind?', blocks: [
          'A mezzanotte UTC, nello stesso momento per tutti. In Italia è l’1:00 d’inverno e le 2:00 d’estate.'
        ] },
        { title: 'Cancellare i miei dati', blocks: [
          'Apri la Raccolta, tocca l’ingranaggio e scegli “Cancella tutta la cronologia”. La Raccolta si svuota e vengono cancellati le tue scelte e i risultati del Daily Blind. Per eliminare anche gli artisti scelti e le impostazioni, elimina l’app.'
        ] },
        { title: 'Privacy', blocks: ['Che cosa salva e che cosa invia l’app è scritto nell’[informativa sulla privacy](/apps/hints-ios/privacy).'] }
      ]
    }
  },
  privacy: {
    en: {
      description: 'Privacy policy for hints, the iPhone app for discovering music by ear.',
      updated: 'Last updated: 24 December 2026',
      intro: ['This policy describes how hints for iPhone handles data. The terminal tool with the same name has [its own policy](/apps/hints/privacy).'],
      sections: [
        { title: 'In short', blocks: [
          'hints has no accounts, no ads, no analytics and no tracking. Your swipes, your Crate and your results stay on your iPhone. To find songs, the app sends artist names and song titles to my server and to Apple, without your name or any identifier.'
        ] },
        { title: 'Who we are', blocks: ['hints is developed and published by Elisa Genesio, an independent developer and the data controller. Contact: egenesio@proton.me.'] },
        { title: 'Data stored on your iPhone', blocks: [
          [
            '**The artists you pick** when you first open the app.',
            '**Your swipes and your Crate**: the songs, what you chose, when, and how many clues you opened.',
            '**Your Daily Blind results** and the day’s songs.',
            '**Your settings**, such as the music app you use.'
          ],
          'I don’t receive this data. It may be part of your iPhone backup, if you make one with iCloud or a computer; Apple handles that backup.'
        ] },
        { title: 'My server', blocks: [
          'To suggest songs, the app asks a small server of mine, hosted by Cloudflare, about artists: for example, who is similar to an artist you picked or liked. The requests contain artist names, music genres and, for songs you reveal or like, their Apple Music link. They contain no name, account or device identifier.',
          'Like any server, it receives your IP address. It uses it only for a moment, to limit the number of requests, and does not store it. The answers are saved for up to 30 days by artist or genre, without any record of who asked. The legal basis is my legitimate interest in running the service and protecting it from abuse.',
          'Cloudflare processes the traffic on my behalf under its [privacy policy](https://www.cloudflare.com/privacypolicy/).'
        ] },
        { title: 'Last.fm', blocks: [
          'My server asks Last.fm for similar artists, genres and popular songs. Last.fm receives artist names and genres from my server, not from your iPhone, so it doesn’t see your IP address.'
        ] },
        { title: 'Apple', blocks: [
          'The app looks up songs in Apple’s catalog, and downloads covers and 30-second previews from Apple. Apple receives the artist and title searched for, the country set on your iPhone and your IP address, under [its privacy policy](https://www.apple.com/legal/privacy/).',
          'If you allow access to Apple Music, the app searches the catalog through it and, when you ask, saves your songs to a playlist called “hints”. It looks through your playlists only to find that one, on your iPhone, and sends nothing about your library to me. You can turn access off in the iPhone’s Settings app.'
        ] },
        { title: 'Links to other apps', blocks: [
          'When you open a song in Apple Music, Spotify or YouTube Music, or open a song.link page, that service receives your request under its own policy. When you share something, you choose where it goes.'
        ] },
        { title: 'Crash reports', blocks: [
          'hints has no crash reporting of its own. If you share analytics with app developers in the iPhone’s settings, or use the TestFlight version, Apple may send me crash reports and the feedback you write.'
        ] },
        { title: 'If you write to me', blocks: ['If you email me, I use your address and message only to reply. You can ask me to delete them.'] },
        { title: 'Deleting your data', blocks: ['“Reset All History” in the app’s Settings deletes your swipes, your Crate and your Daily Blind results. Deleting the app deletes everything it stored on your iPhone. A playlist saved to Apple Music stays there until you delete it.'] },
        { title: 'Your rights', blocks: ['Under the GDPR you can ask to access, correct or delete your personal data, to restrict or object to its use, and you can complain to your data protection authority (in Italy, the Garante). I keep no data that lets me recognise you, except the emails you send me.'] },
        { title: 'Children', blocks: ['hints is not aimed at children and does not knowingly collect their data.'] },
        { title: 'Changes', blocks: ['If this policy changes, the new version will be published on this page with a new date.'] },
        { title: 'Contact', blocks: ['Questions about this policy? Write to [egenesio@proton.me](mailto:egenesio@proton.me). For help with the app, see the [support page](/apps/hints-ios/support).'] }
      ]
    },
    it: {
      description: 'Informativa sulla privacy di hints, l’app per iPhone per scoprire musica a orecchio.',
      updated: 'Ultimo aggiornamento: 24 dicembre 2026',
      intro: ['Questa informativa descrive come hints per iPhone tratta i dati. Lo strumento per terminale con lo stesso nome ha [la sua informativa](/apps/hints/privacy).'],
      sections: [
        { title: 'In breve', blocks: [
          'hints non ha account, pubblicità, statistiche d’uso né tracciamento. Le tue scelte, la Raccolta e i risultati restano sul tuo iPhone. Per trovare i brani, l’app invia nomi di artisti e titoli al mio server e ad Apple, senza il tuo nome né alcun identificativo.'
        ] },
        { title: 'Chi siamo', blocks: ['hints è sviluppato e pubblicato da Elisa Genesio, sviluppatrice indipendente, titolare del trattamento. Contatto: egenesio@proton.me.'] },
        { title: 'Dati salvati sul tuo iPhone', blocks: [
          [
            '**Gli artisti che scegli** quando apri l’app per la prima volta.',
            '**Le tue scelte e la Raccolta**: i brani, che cosa hai deciso, quando, e quanti indizi hai aperto.',
            '**I risultati del Daily Blind** e i brani del giorno.',
            '**Le impostazioni**, come l’app di musica che usi.'
          ],
          'Non ricevo questi dati. Possono far parte del backup del tuo iPhone, se lo fai con iCloud o con un computer; quel backup è gestito da Apple.'
        ] },
        { title: 'Il mio server', blocks: [
          'Per suggerire i brani, l’app chiede informazioni sugli artisti a un mio piccolo server, ospitato da Cloudflare: per esempio, chi somiglia a un artista che hai scelto o che ti è piaciuto. Le richieste contengono nomi di artisti, generi musicali e, per i brani che sveli o che ti piacciono, il loro link di Apple Music. Non contengono nomi, account o identificativi del dispositivo.',
          'Come ogni server, riceve il tuo indirizzo IP. Lo usa solo per un momento, per limitare il numero di richieste, e non lo conserva. Le risposte sono salvate fino a 30 giorni per artista o genere, senza traccia di chi le ha chieste. La base giuridica è il mio legittimo interesse a far funzionare il servizio e a proteggerlo dagli abusi.',
          'Cloudflare tratta il traffico per mio conto secondo la sua [informativa](https://www.cloudflare.com/privacypolicy/).'
        ] },
        { title: 'Last.fm', blocks: [
          'Il mio server chiede a Last.fm artisti simili, generi e brani popolari. Last.fm riceve nomi di artisti e generi dal mio server, non dal tuo iPhone, quindi non vede il tuo indirizzo IP.'
        ] },
        { title: 'Apple', blocks: [
          'L’app cerca i brani nel catalogo di Apple e scarica da Apple le copertine e le anteprime di 30 secondi. Apple riceve l’artista e il titolo cercati, il Paese impostato sull’iPhone e il tuo indirizzo IP, secondo [la sua informativa](https://www.apple.com/legal/privacy/).',
          'Se consenti l’accesso ad Apple Music, l’app lo usa per cercare nel catalogo e, quando lo chiedi, salva i tuoi brani in una playlist chiamata “hints”. Guarda le tue playlist solo per ritrovare quella, sul tuo iPhone, e non mi invia nulla della tua libreria. Puoi togliere l’accesso nell’app Impostazioni dell’iPhone.'
        ] },
        { title: 'Link ad altre app', blocks: [
          'Quando apri un brano in Apple Music, Spotify o YouTube Music, o apri una pagina song.link, quel servizio riceve la tua richiesta secondo la propria informativa. Quando condividi qualcosa, scegli tu dove inviarlo.'
        ] },
        { title: 'Segnalazioni di errori', blocks: [
          'hints non ha un proprio sistema per segnalare gli errori. Se nelle impostazioni dell’iPhone condividi i dati di analisi con gli sviluppatori, o usi la versione TestFlight, Apple può inviarmi le segnalazioni di blocco e i commenti che scrivi.'
        ] },
        { title: 'Se mi scrivi', blocks: ['Se mi mandi un’email, uso il tuo indirizzo e il messaggio solo per risponderti. Puoi chiedermi di cancellarli.'] },
        { title: 'Cancellare i dati', blocks: ['“Cancella tutta la cronologia”, nelle Impostazioni dell’app, elimina le tue scelte, la Raccolta e i risultati del Daily Blind. Eliminando l’app si cancella tutto ciò che ha salvato sull’iPhone. Una playlist salvata su Apple Music resta lì finché non la elimini.'] },
        { title: 'I tuoi diritti', blocks: ['In base al GDPR puoi chiedere di accedere ai tuoi dati personali, correggerli o cancellarli, limitarne l’uso o opporti, e puoi presentare reclamo al Garante per la protezione dei dati personali. Non conservo dati che mi permettano di riconoscerti, tranne le email che mi mandi.'] },
        { title: 'Minori', blocks: ['hints non è rivolto ai bambini e non raccoglie consapevolmente i loro dati.'] },
        { title: 'Modifiche', blocks: ['Se l’informativa cambia, la nuova versione sarà pubblicata su questa pagina con una nuova data.'] },
        { title: 'Contatti', blocks: ['Domande su questa informativa? Scrivi a [egenesio@proton.me](mailto:egenesio@proton.me). Per un aiuto con l’app, vedi la [pagina di assistenza](/apps/hints-ios/support).'] }
      ]
    }
  }
};
