/* أعمدة أفقية: O مصمت و E مخطط (لا نعتمد على اللون وحده) */
window.ChiCharts = {
  bars(labels, observed, expected) {
    const max = Math.max(...observed, ...(expected || []));
    return '<div class="bars" role="img" aria-label="' + labels.map((l, i) => l + ': المرصود ' + observed[i] + (expected ? '، المتوقع ' + expected[i] : '')).join('؛ ') + '">'
      + labels.map((l, i) => '<div class="bar"><span>' + l + '</span><div><i style="width:' + observed[i] / max * 100 + '%"></i>'
        + (expected ? '<i class="exp" style="width:' + expected[i] / max * 100 + '%"></i>' : '') + '</div></div>').join('')
      + '</div><p class="mute">' + labels.map((l, i) => l + ': ' + observed[i] + (expected ? ' / ' + expected[i] : '')).join(' · ')
      + (expected ? '<br>العمود المصمت = المرصود O، المخطط = المتوقع E' : '') + '</p>';
  }
};
