const uuidv4 = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

const parseJSON = (data) => {
  try {
    return JSON.parse(data);
  } catch (err) {
    console.log(`Failed to parse json: [${JSON.stringify(data)}]`);
    return null;
  }
};

module.exports = {
  uuidv4,
  parseJSON
};