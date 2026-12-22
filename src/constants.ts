import { InstructionStep } from './types';

export const STANDARD_INSTRUCTIONS: InstructionStep[] = [
  {
    id: 'welcome',
    english: 'Welcome. Please have a seat and get comfortable.',
    translations: {
      spanish: 'Bienvenido. Por favor, tome asiento y póngase cómodo.',
      french: 'Bienvenue. Veuillez vous asseoir et vous installer confortablement.',
      arabic: 'أهلاً بك. يرجى الجلوس والشعور بالراحة.',
    },
  },
  {
    id: 'position',
    english: 'Place your chin in the chin rest and your forehead firmly against the forehead strap.',
    translations: {
      spanish: 'Coloque la barbilla en el soporte y la frente firmemente contra la correa frontal.',
      french: 'Placez votre menton sur le support et votre front fermement contre la sangle frontale.',
      arabic: 'ضع ذقنك في مسند الذقن وجبهتك بإحكام مقابل حزام الجبهة.',
    },
  },
  {
    id: 'patch_eye',
    english: 'I am going to cover your left eye now. We will test your right eye first.',
    translations: {
      spanish: 'Voy a cubrir su ojo izquierdo ahora. Probaremos primero su ojo derecho.',
      french: 'Je vais couvrir votre œil gauche maintenant. Nous allons d\'abord tester votre œil droit.',
      arabic: 'سأقوم بتغطية عينك اليسرى الآن. سنختبر عينك اليمنى أولاً.',
    },
  },
  {
    id: 'fixation',
    english: 'Look straight ahead at the central target light. Keep your eyes on that spot throughout the test.',
    translations: {
      spanish: 'Mire directamente a la luz central fija. Mantenga la vista en ese punto durante toda la prueba.',
      french: 'Regardez droit devant vous la cible lumineuse centrale. Gardez les yeux sur ce point tout au long du test.',
      arabic: 'انظر مباشرة إلى ضوء الهدف المركزي. أبقِ عينيك على تلك النقطة طوال الاختبار.',
    },
  },
  {
    id: 'trigger_instruction',
    english: 'You will see small flashes of light in your peripheral vision. Press the trigger button whenever you see one.',
    translations: {
      spanish: 'Verá pequeños destellos de luz en su visión periférica. Presione el pulsador cada vez que vea uno.',
      french: 'Vous verrez de petits éclairs de lumière dans votre vision périphérique. Appuyez sur le bouton chaque fois que vous en voyez un.',
      arabic: 'سترى ومضات صغيرة من الضوء في رؤيتك المحيطية. اضغط على زر التشغيل كلما رأيت واحداً.',
    },
  },
  {
    id: 'dim_flashes',
    english: 'Some flashes will be bright and easy to see; others will be very dim and hard to see. This is normal.',
    translations: {
      spanish: 'Algunos destellos serán brillantes y fáciles de ver; otros serán muy tenues y difíciles de ver. Esto es normal.',
      french: 'Certains éclairs seront brillants et faciles à voir ; d\'autres seront très faibles et difficiles à voir. C\'est normal.',
      arabic: 'ستكون بعض الومضات ساطعة وسهلة الرؤية؛ والبعض الآخر سيكون خافتاً جداً ويصعب رؤيته. هذا أمر طبيعي.',
    },
  },
  {
    id: 'missing_flashes',
    english: 'Don\'t worry if you think you missed a flash. The machine is looking for your threshold.',
    translations: {
      spanish: 'No se preocupe si cree que se perdió un destello. La máquina está buscando su umbral de visión.',
      french: 'Ne vous inquiétez pas si vous pensez avoir manqué un éclair. La machine cherche votre seuil de vision.',
      arabic: 'لا تقلق إذا كنت تعتقد أنك فاتتك ومضة. الجهاز يبحث عن حد الرؤية الخاص بك.',
    },
  },
  {
    id: 'blinking',
    english: 'You can blink normally, but try not to move your eye from the central target.',
    translations: {
      spanish: 'Puede parpadear normalmente, pero intente no mover el ojo del objetivo central.',
      french: 'Vous pouvez cligner des yeux normalement, mais essayez de ne pas quitter la cible centrale des yeux.',
      arabic: 'يمكنك الرمش بشكل طبيعي، ولكن حاول ألا تحرك عينك عن الهدف المركزي.',
    },
  },
  {
    id: 'halfway',
    english: 'You are doing a great job. We are about halfway through this eye.',
    translations: {
      spanish: 'Está haciendo un gran trabajo. Estamos aproximadamente a la mitad de este ojo.',
      french: 'Vous faites du bon travail. Nous en sommes à peu près à la moitié pour cet œil.',
      arabic: 'أنت تقوم بعمل رائع. لقد قطعنا منتصف الطريق تقريباً لهذه العين.',
    },
  },
  {
    id: 'dont_look_around',
    english: 'Keep looking straight ahead at the center. Do not look for the lights; let them come to you.',
    translations: {
      spanish: 'Siga mirando directamente al centro. No busque las luces; deje que aparezcan.',
      french: 'Continuez à regarder droit devant vous, au centre. Ne cherchez pas les lumières ; laissez-les venir à vous.',
      arabic: 'استمر في النظر مباشرة إلى الأمام في المنتصف. لا تبحث عن الأضواء؛ دعها تأتي إليك.',
    },
  },
  {
    id: 'pause_rest',
    english: 'If you are tired and need a break, hold the button down to pause the test.',
    translations: {
      spanish: 'Si está cansado y necesita un descanso, mantenga presionado el botón para pausar la prueba.',
      french: 'Si vous êtes fatigué et avez besoin d\'une pause, maintenez le bouton enfoncé pour mettre le test en pause.',
      arabic: 'إذا كنت متعباً وتحتاج إلى استراحة، فاضغط باستمرار على الزر لإيقاف الاختبار مؤقتاً.',
    },
  },
  {
    id: 'almost_done',
    english: 'Almost finished with this eye. Just one more minute of concentration.',
    translations: {
      spanish: 'Casi terminamos con este ojo. Solo un minuto más de concentración.',
      french: 'C\'est presque fini pour cet œil. Encore une petite minute de concentration.',
      arabic: 'أوشكت على الانتهاء من هذه العين. دقيقة واحدة فقط من التركيز.',
    },
  },
  {
    id: 'switch_eye',
    english: 'This eye is finished. Now we will switch the patch to the other eye.',
    translations: {
      spanish: 'Este ojo ha terminado. Ahora cambiaremos el parche al otro ojo.',
      french: 'C\'est fini pour cet œil. Maintenant, nous allons changer le cache de côté.',
      arabic: 'انتهينا من هذه العين. الآن سنقوم بنقل الرقعة إلى العين الأخرى.',
    },
  },
  {
    id: 'finished_total',
    english: 'The test is completely finished. You can sit back and relax now.',
    translations: {
      spanish: 'La prueba ha terminado por completo. Ahora puede recostarse y relajarse.',
      french: 'Le test est complètement terminé. Vous pouvez maintenant vous reculer et vous détendre.',
      arabic: 'انتهى الاختبار تماماً. يمكنك الجلوس والاسترخاء الآن.',
    },
  },
  {
    id: 'eye_joke',
    english: 'To finish up, a little joke: Why did the smartphone wear glasses? Because it lost all of its contacts!',
    translations: {
      spanish: 'Para terminar, un pequeño chiste de ojos: ¿Por qué el teléfono móvil llevaba gafas? ¡Porque había perdido todos sus contactos!',
      french: 'Pour terminer, une petite blague : Pourquoi le smartphone porte-t-il des lunettes ? Parce qu\'il a perdu tous ses contacts !',
      arabic: 'لإنهاء الاختبار، إليك نكتة صغيرة: لماذا يرتدي الهاتف الذكي النظارات؟ لأنه فقد كل جهات الاتصال الخاصة به!',
    },
  },
];

export const PTOSIS_INSTRUCTIONS: InstructionStep[] = [
  {
    id: 'ptosis_welcome',
    english: 'Welcome. Please have a seat and get comfortable for our visual field eyelid test.',
    translations: {
      spanish: 'Bienvenido. Por favor, tome asiento y póngase cómodo para nuestra prueba de párpados y campo visual.',
      french: 'Bienvenue. Veuillez vous asseoir et vous installer confortablement pour notre test de paupière et de champ visuel.',
      arabic: 'أهلاً بك. يرجى الجلوس والشعور بالراحة من أجل اختبار الجفن والمجال البصري.',
    },
  },
  {
    id: 'ptosis_explanation',
    english: 'During this test, you must look straight ahead and click the button only when you see a flash of light.',
    translations: {
      spanish: 'Durante esta prueba, debe mirar hacia adelante y presionar el botón únicamente cuando vea un destello de luz.',
      french: 'Pendant ce test, vous devez regarder droit devant vous et appuyer sur le bouton uniquement lorsque vous voyez un flash de lumière.',
      arabic: 'خلال هذا الاختبار، يجب أن تنظر مباشرة إلى الأمام وتضغط على الزر فقط عندما ترى وميضاً من الضوء.',
    },
  },
  {
    id: 'raise_eyelid_right',
    english: 'Please raise your upper eyelid with your finger for the test, starting with the right eye.',
    translations: {
      spanish: 'Por favor, levante su párpado superior con el dedo para la prueba, comenzando con el ojo derecho.',
      french: 'Veuillez soulever votre paupière supérieure avec votre doigt pour le test, en commençant par l\'œil droit.',
      arabic: 'يرجى رفع جفنك العلوي بإصبعك للاختبار، بدءاً بالعين اليمنى.',
    },
  },
  {
    id: 'lock_focus_orange',
    english: 'Lock your focus and gaze onto the small orange light at the bottom of the cross straight ahead.',
    translations: {
      spanish: 'Fije su mirada y concéntrese en la pequeña luz naranja en la parte inferior de la cruz que está justo enfrente.',
      french: 'Fixez votre regard et concentrez-vous sur la petite lumière orange au bas de la croix droit devant vous.',
      arabic: 'ثبّت تركيزك ونظرك على الضوء البرتقالي الصغير في أسفل الصليب مباشرة أمامك.',
    },
  },
  {
    id: 'repeat_left',
    english: 'Now, we will repeat this process for the left eye. Please raise your left eyelid with your finger.',
    translations: {
      spanish: 'Ahora, repetiremos este proceso para el ojo izquierdo. Por favor, levante su párpado izquierdo con el dedo.',
      french: 'Maintenant, nous allons répéter ce processus pour l\'œil gauche. Veuillez soulever votre paupière gauche avec votre doigt.',
      arabic: 'الآن، سنقوم بتكرار هذه العملية للعين اليسرى. يرجى رفع جفنك الأيسر بإصبعك.',
    },
  },
  {
    id: 'repeat_no_holding',
    english: 'Lastly, we will repeat the test again without holding the eyelids. Just blink and look naturally.',
    translations: {
      spanish: 'Por último, repetiremos la prueba de nuevo sin sostener los párpados. Simplemente parpadee y mire con naturalidad.',
      french: 'Enfin, nous allons répéter le test à nouveau sans retenir les paupières. Clignez simplement des yeux et regardez naturellement.',
      arabic: 'أخيراً، سنقوم بتكرار الاختبار مرة أخرى دون إمساك الجفون. فقط ارمش وانظر بشكل طبيعي.',
    },
  },
  {
    id: 'ptosis_finished',
    english: 'The test is completely finished. You can relax now, thank you so much!',
    translations: {
      spanish: 'La prueba ha terminado por completo. Ahora puede relajarse, ¡muchas gracias!',
      french: 'Le test est complètement terminé. Vous pouvez vous détendre maintenant, merci beaucoup !',
      arabic: 'انتهى الاختبار تماماً. يمكنك الاسترخاء الآن، شكراً جزيلاً لك!',
    },
  },
  {
    id: 'ptosis_joke',
    english: 'To finish up, a little joke: Why did the smartphone wear glasses? Because it lost all of its contacts!',
    translations: {
      spanish: 'Para terminar, un pequeño chiste de ojos: ¿Por qué el teléfono móvil llevaba gafas? ¡Porque había perdido todos sus contactos!',
      french: 'Pour terminer, une petite blague : Pourquoi le smartphone porte-t-il des lunettes ? Parce qu\'il a perdu tous ses contacts !',
      arabic: 'لإنهاء الاختبار، إليك نكتة صغيرة: لماذا يرتدي الهاتف الذكي النظارات؟ لأنه فقد كل جهات الاتصال الخاصة به!',
    },
  },
];

// Fallback for backwards compatibility or single references
export const INSTRUCTIONS = STANDARD_INSTRUCTIONS;


// Keep the left-eye variant and bundled audio in sync.
export const PATCH_LEFT_ARABIC = 'سأقوم بتغطية عينك اليمنى الآن. سنختبر عينك اليسرى.';
export const ARABIC_AUDIO_PRESETS = [
  ...STANDARD_INSTRUCTIONS.map(step => ({ id: step.id, text: step.translations.arabic })),
  ...PTOSIS_INSTRUCTIONS.map(step => ({ id: step.id, text: step.translations.arabic })),
  { id: 'patch_eye_left', text: PATCH_LEFT_ARABIC }
];
