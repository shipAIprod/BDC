'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.bulkInsert('assets', [
      {uri : '/366b462911051a6e39c100eb56953c6a.png', type: 'background', label: 'HTV-DWTS 1', hidden: true},
      {uri : '/277bd935f079fe83a9dd6c11813572c2.png', type: 'background', label: 'HTV-Airport 1', hidden: true},
      {uri : '/7c7c8095de20577644dd473b03103b6f.png', type: 'background', label: 'HTV-Alarm-Clock 1', hidden: true},
      {uri : '/f36053211502beef8cdba748b87c92fb.png', type: 'background', label: 'HTV-Auto-Racing 1', hidden: true},
      {uri : '/437e8d21469227d866ffb09c3c0c1284.png', type: 'background', label: 'HTV-Auto-Racing 2', hidden: true},
      {uri : '/be898c5b0c6c767765464106ba700f88.png', type: 'background', label: 'HTV-Baseball 1', hidden: true},
      {uri : '/1d7fe1243621716eac1f5e63e2e0a95d.png', type: 'background', label: 'HTV-Basketball 1', hidden: true},
      {uri : '/305d91122f498a3c0fa2c0887ee4b094.png', type: 'background', label: 'HTV-Christmas 1', hidden: true},
      {uri : '/2126881beb4ef04409e9c4a417e6fa3f.png', type: 'background', label: 'HTV-Crime 1', hidden: true},
      {uri : '/703d9f021872264f0ecd0acdc83c394f.png', type: 'background', label: 'HTV-Default 1', hidden: true},
      {uri : '/193d8c6188f1d357f09300d23df35cec.png', type: 'background', label: 'HTV-Fall 1', hidden: true},
      {uri : '/d31a0092deefacf438fed5e05e0b66c2.png', type: 'background', label: 'HTV-Football 1', hidden: true},
      {uri : '/a279ada9b38a63a37acf5b67de29193c.png', type: 'background', label: 'HTV-Hacking-Security 1', hidden: true},
      {uri : '/dcc6ef4e67a20783fe6e491f0c950e6a.png', type: 'background', label: 'HTV-Halloween 1', hidden: true},
      {uri : '/e7e55fa6c2aa4202e3e033f21bef04b9.png', type: 'background', label: 'HTV-Hockey 1', hidden: true},
      {uri : '/8c616ebeda432fc57aeb46ab70023e70.png', type: 'background', label: 'HTV-Holidays 1', hidden: true},
      {uri : '/9031e848755e6806a63ea7e3c2507e6b.png', type: 'background', label: 'HTV-Lightning-Weather 1', hidden: true},
      {uri : '/3e9ccc458aea965c0c30ba0b9b85431b.png', type: 'background', label: 'HTV-Medical 1', hidden: true},
      {uri : '/77e915b180cb433af9e5cd534466b064.png', type: 'background', label: 'HTV-Military Vets 1', hidden: true},
      {uri : '/10b1b5d5885e2eb865aa26e07c44b237.png', type: 'background', label: 'HTV-Movie-Theater 1', hidden: true},
      {uri : '/cebed839c5fabd21b367001ea6268476.png', type: 'background', label: 'HTV-Pentagon 1', hidden: true},
      {uri : '/70223ea595b1e1537ec363220c6f7427.png', type: 'background', label: 'HTV-School-Buses 1', hidden: true},
      {uri : '/d24b9c6957d75a5b21abffc323eac229.png', type: 'background', label: 'HTV-Schools 1', hidden: true},
      {uri : '/6fd57f7984769cc70d67eb183276be0a.png', type: 'background', label: 'HTV-Shopping 1', hidden: true},
      {uri : '/90c298e2045c5963176d52cc1d0022c9.png', type: 'background', label: 'HTV-Stock-Market 1', hidden: true},
      {uri : '/355e5629d473cae3d7c9f3ad3c9784a0.png', type: 'background', label: 'HTV-Supreme-Court 1', hidden: true},
      {uri : '/723f7a18fb56af76c814205eefa49ca8.png', type: 'background', label: 'HTV-Thanksgiving 1', hidden: true},
      {uri : '/d8ee63df6e60acb6d2cdcc7cccc6445a.png', type: 'background', label: 'HTV-Traffic 1', hidden: true},
      {uri : '/40f7122c78ab1c26955ebfb79f86081b.png', type: 'background', label: 'HTV-US-Capitol 1', hidden: true},
      {uri : '/cf7a189aa61d60efe56e3d6b7dbbf2b3.png', type: 'background', label: 'HTV-US-Flag 1', hidden: true},
      {uri : '/b6d8a331d2630018b34ca0ba3aabe326.png', type: 'background', label: 'HTV-Vote-Buttons 1', hidden: true},
      {uri : '/8f11efca5fc4d6f7a37bd39f0b68b8c1.png', type: 'background', label: 'HTV-White-House 1', hidden: true},
      {uri : '/ca54d69fc18507fbe475e94c40a9701f.png', type: 'background', label: 'HTV-Winter-Weather 1', hidden: true},
      {uri : '/7430683c7e60e00dfc12ab4c3c3e9673.png', type: 'background', label: 'HTV-Addiction 1', hidden: true},
      {uri : '/c2d01450ad9dd7d8ce70b34d109f8e42.png', type: 'background', label: 'HTV-The-Voice 1', hidden: true},
    ]);
  },

  down: function (queryInterface, Sequelize) {
  }
};
