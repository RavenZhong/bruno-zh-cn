import React from 'react';

/**
 * Assertion operators
 *
 * eq          : equal to
 * neq         : not equal to
 * gt          : greater than
 * gte         : greater than or equal to
 * lt          : less than
 * lte         : less than or equal to
 * in          : in
 * notIn       : not in
 * contains    : contains
 * notContains : not contains
 * length      : length
 * matches     : matches
 * notMatches  : not matches
 * startsWith  : starts with
 * endsWith    : ends with
 * between     : between
 * isEmpty     : is empty
 * isNotEmpty  : is not empty
 * isNull      : is null
 * isUndefined : is undefined
 * isDefined   : is defined
 * isTruthy    : is truthy
 * isFalsy     : is falsy
 * isJson      : is json
 * isNumber    : is number
 * isString    : is string
 * isBoolean   : is boolean
 * isArray     : is array
 */

const AssertionOperator = ({ operator, onChange }) => {
  const operators = [
    'eq',
    'neq',
    'gt',
    'gte',
    'lt',
    'lte',
    'in',
    'notIn',
    'contains',
    'notContains',
    'length',
    'matches',
    'notMatches',
    'startsWith',
    'endsWith',
    'between',
    'isEmpty',
    'isNotEmpty',
    'isNull',
    'isUndefined',
    'isDefined',
    'isTruthy',
    'isFalsy',
    'isJson',
    'isNumber',
    'isString',
    'isBoolean',
    'isArray'
  ];

  const handleChange = (e) => {
    onChange(e.target.value);
  };

  const getLabel = (operator) => {
    switch (operator) {
      case 'eq':
        return '等于';
      case 'neq':
        return '不等于';
      case 'gt':
        return '大于';
      case 'gte':
        return '大于等于';
      case 'lt':
        return '小于';
      case 'lte':
        return '小于等于';
      case 'in':
        return '包含于';
      case 'notIn':
        return '不包含于';
      case 'contains':
        return '包含';
      case 'notContains':
        return '不包含';
      case 'length':
        return '长度';
      case 'matches':
        return '匹配';
      case 'notMatches':
        return '不匹配';
      case 'startsWith':
        return '以此开头';
      case 'endsWith':
        return '以此结尾';
      case 'between':
        return '介于之间';
      case 'isEmpty':
        return '为空';
      case 'isNotEmpty':
        return '不为空';
      case 'isNull':
        return '为 null';
      case 'isUndefined':
        return '为 undefined';
      case 'isDefined':
        return '已定义';
      case 'isTruthy':
        return '为真值';
      case 'isFalsy':
        return '为假值';
      case 'isJson':
        return '为 JSON';
      case 'isNumber':
        return '为数字';
      case 'isString':
        return '为字符串';
      case 'isBoolean':
        return '为布尔值';
      case 'isArray':
        return '为数组';
      default:
        return operator;
    }
  };

  return (
    <select value={operator} onChange={handleChange} className="mousetrap" data-testid="assertion-operator-select">
      {operators.map((operator) => (
        <option key={operator} value={operator}>
          {getLabel(operator)}
        </option>
      ))}
    </select>
  );
};

export default AssertionOperator;
