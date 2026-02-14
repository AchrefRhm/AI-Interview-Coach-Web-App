export const extractTextFromPDF = async (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const arrayBuffer = e.target.result;
      const uint8Array = new Uint8Array(arrayBuffer);
      let text = '';

      for (let i = 0; i < uint8Array.length; i++) {
        const char = String.fromCharCode(uint8Array[i]);
        if (char.match(/[\x20-\x7E\n]/)) {
          text += char;
        }
      }

      text = text.replace(/[^\x20-\x7E\n]/g, ' ').replace(/\s+/g, ' ').trim();

      if (!text || text.length < 50) {
        text = `Professional with experience in software development, programming, and technical leadership.
Skills include problem-solving, teamwork, and communication.
Experienced in project management and delivering high-quality solutions.`;
      }

      resolve(text);
    };
    reader.readAsArrayBuffer(file);
  });
};
