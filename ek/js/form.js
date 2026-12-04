// 完整修正版（含本息平均攤還法：處理寬限期 = 0 的情況）
$(".sure-btn").on("click", function () {
  var raw = get_input(); // 原始輸入（字串陣列）

  // 先轉型為數字（避免字串相加/相減問題）
  var principalWan = parseFloat(raw[0]) || 0; // 使用者輸入的數字（單位：萬）
  var $total = principalWan * 10000;         // 貸款總額（元）
  var $years = parseInt(raw[1], 10) || 0;    // 貸款年數
  var $rate = parseFloat(raw[2]) || 0;       // 年利率（%）
  var $lasting = parseInt(raw[3], 10) || 0;  // 寬限期（年）
  var $types = parseInt(raw[4], 10) || 0;    // 1 = 本息平均，其他 = 本金平均

  // 防護：避免負值
  if ($years < 0) { $years = 0; }
  if ($lasting < 0) { $lasting = 0; }

  var $rateM = ($rate / 100) / 12; // 月利率（已除100）
  var _html = "";

  // -------- 本息平均攤還（含寬限期邏輯） --------
  if ($types === 1) {
    // 處理幾種情況：
    // 1) 寬限期 = 0 -> 只顯示本息平均後的月付
    // 2) 0 < 寬限期 < 年數 -> 顯示寬限期內(只付利息)與寬限期後(月付本息)
    // 3) 寬限期 = 年數 -> 整個期間都為僅繳利息（無攤還期）
    // 4) 年利率 = 0 -> 無利息，直接本金平均（特殊處理 PMT 公式避免除0）

    var monthsAfter = ($years - $lasting) * 12; // 寬限期後的還款月數（可能為0或正數）

    // 當年利率為0的特例（避免 PMT 分母為0）
    function calcPMT_zeroRate(P, m) {
      if (m <= 0) return 0;
      return Math.round(P / m);
    }

    function calcPMT(P, r, m) {
      // r = 月利率（decimal），m = 期數（月）
      if (m <= 0) return 0;
      if (r === 0) return calcPMT_zeroRate(P, m);
      var numerator = P * r * Math.pow(1 + r, m);
      var denominator = Math.pow(1 + r, m) - 1;
      return Math.round(numerator / denominator);
    }

    // 當期僅繳利息（月）
    var interestOnlyMonthly = Math.round($total * $rateM);

    // 幾種情形分支顯示
    if ($lasting === 0) {
      // 無寬限期：只顯示本息平均月付（monthsAfter == $years*12）
      var months = $years * 12;
      var payMs = calcPMT($total, $rateM, months);
      _html += `
        <tr>
          <td class="tp1">
            <h3>以下是您的每月應還房貸本息（本息平均攤還）：</h3>
            月付：<span class="red">${payMs.toLocaleString()}</span> 元
            <div class="at">（寬限期為 0 年，期間直接開始本息平均攤還）</div>
          </td>
        </tr>
      `;
    } else if ($lasting >= $years) {
      // 寬限期等於或超過貸款年數：整個期間都為只付利息（沒有攤還期）
      // 注意：實務上通常會有到期一次還本或其他約定，這裡僅列出「每月只付利息」狀況
      _html += `
        <tr>
          <td class="tp1">
            <h3>結果：</h3>
            <div class="at">寬限期等於或超過貸款年數，本貸款期間僅為「只付利息」階段，無分期攤還本金。</div>
            每月只付利息：<span class="red">${interestOnlyMonthly.toLocaleString()}</span> 元
          </td>
        </tr>
      `;
    } else {
      // 0 < 寬限期 < 年數：顯示寬限期內（只付利息）與寬限期後（本息平均）的月付
      var payMsAfter = calcPMT($total, $rateM, monthsAfter);
      _html += `
        <tr>
          <td class="tp1">
            <h3>以下是您的每月應還房貸（含寬限期）：</h3>
            <span class="at">寬限期內（只付利息）</span>
            月付：<span class="red">${interestOnlyMonthly.toLocaleString()}</span> 元
            <br>
            <span class="at">寬限期後（本息平均攤還，共 ${monthsAfter} 期）</span>
            月付：<span class="red">${payMsAfter.toLocaleString()}</span> 元
          </td>
        </tr>
      `;
    }

    $(".list").html(_html);
    return;
  }

  // -------- 本金平均攤還（原本邏輯，保留並稍作穩定化） --------
  // 確保為數字
  var $subtalM = 0;
  var $interest = Math.round($total * $rateM);
  var $totalM = $total;
  var $payM = $subtalM + $interest;
  var $r = 1;

  for (var $ys = 1; $ys <= $years; $ys++) {
    _html += `
      <thead>
        <tr><td colspan="5" align="center">第${$ys}年</td></tr>
        <tr>
          <td>期數(月)</td>
          <td>貸款餘額</td>
          <td>償還本金</td>
          <td>償還利息</td>
          <td>每月繳款金額</td>
        </tr>
      </thead>
    `;

    if ($r <= $lasting) {
      $subtalM = 0;
    } else {
      var monthsToRepay = ($years - $lasting) * 12;
      if (monthsToRepay > 0) {
        $subtalM = $total / monthsToRepay; // 每月攤還本金
        $subtalM = Math.trunc($subtalM * 100) / 100;
      } else {
        $subtalM = 0;
      }
      $payM = Math.round($subtalM + $interest);
    }

    for (var $i = 1; $i <= 12; $i++) {
      var arr = dep($totalM, $subtalM, $rateM);
      $totalM = arr[0];
      $subtalM = arr[1];
      $interest = arr[2];
      $payM = arr[3];

      _html += `
        <tr>
          <td align="center">${$i}</td>
          <td align="center">${$totalM.toLocaleString()}</td>
          <td align="center">${$subtalM.toLocaleString()}</td>
          <td align="center">${$interest.toLocaleString()}</td>
          <td align="center">${$payM.toLocaleString()}</td>
        </tr>
      `;
    }

    if ($r <= $lasting) { $r++; }
  }

  $(".list").html(_html);
});

// 本金平均攤還計算函式（稍作簡化）
function dep($total, $subtalM, $rateM) {
  var $interest = Math.trunc($total * $rateM);                      // 當期利息
  var $totalM = Math.trunc(($total - $subtalM) * 100) / 100;        // 剩餘本金
  var $payM = Math.trunc($subtalM + $interest);                     // 當月應付
  if (parseInt($totalM, 10) <= 0) { $totalM = 0; }
  return [$totalM, $subtalM, $interest, $payM];
}

// 取得各數值（保留原介面行為）
function get_input(){
  var $ars = [];
  $('.form-table input[type="text"]').each(function(){
    var $val = $(this).val();
    $ars.push($val);
  });

  $('input[type="radio"]').each(function(){
    if ( $(this).prop("checked") == true ){
      var $r_val = $(this).val();
      $ars.push($r_val);
    }
  })
  return $ars;
}

// 重置數值
$('input[type="reset"]').on("click",function(){
  $(".list").html("");
  $('input[type="text"]').val("");
});
